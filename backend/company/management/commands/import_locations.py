"""
Import countries/states/cities with BOTH English (en) and Persian (fa) using django-parler.

- Verifies DB + required tables. If missing, runs `migrate company` automatically.
- Safely handles countries where "translations" is null/missing.
- Uses Persian in countries.json (translations.fa or native) when present; else translates.
- For STATES and CITIES, prefers names from dedicated FA JSON files (paired by `id`).
- **Commits progressively (no giant atomic block)** so progress is not lost if interrupted.
"""

import json
import os
import time
import html

from django.core.management.base import BaseCommand, CommandError
from django.core.management import call_command
from django.db import connection
from django.conf import settings
from parler.utils.context import switch_language

from company.models import Country, State, City  # type: ignore

_OVERRIDES_EN_TO_FA = {
    "Iran": "ایران",
    "IRAN": "ایران",
    "United States": "ایالات متحده آمریکا",
    "U.S.A.": "ایالات متحده آمریکا",
    "USA": "ایالات متحده آمریکا",
    "UAE": "امارات متحده عربی",
    "United Arab Emirates": "امارات متحده عربی",
    "United Kingdom": "بریتانیا",
    "UK": "بریتانیا",
    "Côte d’Ivoire": "ساحل عاج",
    "Ivory Coast": "ساحل عاج",
}

class _BaseTranslator:
    def __init__(self, source="en", target="fa"):
        self.source = source
        self.target = target
        self._cache = {}

    def _key(self, text: str) -> str:
        return (text or "").strip()

    def translate(self, text: str) -> str:
        key = self._key(text)
        if not key:
            return ""
        if key in _OVERRIDES_EN_TO_FA:
            return _OVERRIDES_EN_TO_FA[key]
        if key in self._cache:
            return self._cache[key]
        out = self._translate_one(key)
        self._cache[key] = out
        return out

    def _translate_one(self, text: str) -> str:
        raise NotImplementedError

class GoogleV2Translator(_BaseTranslator):
    def __init__(self, source="en", target="fa"):
        super().__init__(source, target)
        from google.cloud import translate_v2 as translate  # type: ignore
        self.client = translate.Client()

    def _translate_one(self, text: str) -> str:
        try:
            res = self.client.translate(
                text, source_language=self.source, target_language=self.target, format_="text"
            )
            return html.unescape(res.get("translatedText") or text)
        except Exception:
            return text

class LibreTranslator(_BaseTranslator):
    def __init__(self, source="en", target="fa"):
        super().__init__(source, target)
        import requests  # type: ignore
        self.requests = requests
        self.base_url = os.getenv("LIBRETRANSLATE_URL", "")
        self.api_key = os.getenv("LIBRETRANSLATE_API_KEY", "")
        if not self.base_url:
            raise RuntimeError("LIBRETRANSLATE_URL is not set")

    def _translate_one(self, text: str) -> str:
        try:
            r = self.requests.post(
                f"{self.base_url.rstrip('/')}/translate",
                json={
                    "q": text,
                    "source": self.source,
                    "target": self.target,
                    "format": "text",
                    "api_key": self.api_key,
                },
                timeout=30,
            )
            r.raise_for_status()
            return (r.json().get("translatedText") or "") or text
        except Exception:
            return text

class IdentityTranslator(_BaseTranslator):
    def _translate_one(self, text: str) -> str:
        return text

def build_translator():
    preferred = os.getenv("TRANSLATION_PROVIDER", "google").lower()
    if preferred in ("google", "gcloud", "gtranslate"):
        try:
            return GoogleV2Translator(source="en", target="fa")
        except Exception:
            pass
    try:
        if os.getenv("LIBRETRANSLATE_URL"):
            return LibreTranslator(source="en", target="fa")
    except Exception:
        pass
    return IdentityTranslator()


class Command(BaseCommand):
    help = "Loads countries, states, and cities into the database with English + Persian translations."

    def add_arguments(self, parser):
        parser.add_argument("--countries", default="data/countries.json")
        parser.add_argument("--states-en", default="data/states_en.json")
        parser.add_argument("--states-fa", default="data/states_fa.json")
        parser.add_argument("--cities-en", default="data/cities_en.json")
        parser.add_argument("--cities-fa", default="data/cities_fa.json")
        parser.add_argument("--states", default=None)
        parser.add_argument("--cities", default=None)

        parser.add_argument(
            "--city-batch",
            type=int,
            default=5000,
            help="How often to print city progress.",
        )


    def _set_name(self, obj, lang: str, value: str):
        from django.db import transaction
        with transaction.atomic():
            with switch_language(obj, lang):
                obj.name = value or ""
                obj.save()

    def _ensure_db_ready(self):
        db = settings.DATABASES.get("default", {})
        host = db.get("HOST", "")
        if host is None:
            raise CommandError(
                "DATABASES['default']['HOST'] is None. Set it to '' or '127.0.0.1' (or a socket path string)."
            )
        try:
            connection.ensure_connection()
        except Exception as e:
            raise CommandError(f"Cannot connect to the database: {e}")

        needed = {
            "company_country",
            "company_country_translation",
            "company_state",
            "company_state_translation",
            "company_city",
            "company_city_translation",
        }
        have = set(connection.introspection.table_names())
        missing = sorted(t for t in needed if t not in have)

        if missing:
            self.stdout.write(self.style.WARNING(
                f"Missing tables: {', '.join(missing)}. Running migrations for 'company'…"
            ))
            call_command("migrate", "company", verbosity=1, interactive=False)
            have = set(connection.introspection.table_names())
            missing = sorted(t for t in needed if t not in have)
            if missing:
                raise CommandError(
                    "Required tables are still missing after migrate: "
                    + ", ".join(missing)
                    + ". Run `python manage.py makemigrations` then `python manage.py migrate` and try again."
                )

    def _load_json(self, path: str):
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)

    def _build_id_to_fa_map(self, items):
        """
        From a FA-language JSON list, build {int(id): stripped 'name'}.
        Ignores items without id/name.
        """
        out = {}
        for it in items or []:
            if not isinstance(it, dict):
                continue
            _id = it.get("id")
            name = (it.get("name") or "").strip()
            if _id is None or not name:
                continue
            try:
                out[int(_id)] = name
            except Exception:
                continue
        return out

    def _safe_fa_from_country(self, c: dict, en_name: str, translator) -> str:
        """
        Safely extract a Persian country name from JSON, tolerating:
        - 'translations' missing or null
        - 'native' missing or null
        """
        translations = c.get("translations")
        if not isinstance(translations, dict):
            translations = {}
        fa = translations.get("fa")
        if fa and isinstance(fa, str) and fa.strip():
            return fa.strip()

        native = c.get("native")
        if native and isinstance(native, str) and native.strip():
            return native.strip()

        return translator.translate(en_name)


    def handle(self, *args, **kwargs):
        countries_file = kwargs["countries"]
        states_en_file = kwargs.get("states_en") or kwargs.get("states")
        states_fa_file = kwargs.get("states_fa")  # may be None
        cities_en_file = kwargs.get("cities_en") or kwargs.get("cities")
        cities_fa_file = kwargs.get("cities_fa")  # may be None
        city_batch = int(kwargs.get("city_batch") or 5000)

        self.stdout.write(self.style.SUCCESS("Starting location data import (en + fa)…"))
        self._ensure_db_ready()

        try:
            countries_data = self._load_json(countries_file)

            if not states_en_file:
                states_en_file = "data/states_en.json"
            states_en_data = self._load_json(states_en_file)
            states_fa_data = []
            if states_fa_file and os.path.exists(states_fa_file):
                states_fa_data = self._load_json(states_fa_file)

            if not cities_en_file:
                cities_en_file = "data/cities_en.json"
            cities_en_data = self._load_json(cities_en_file)
            cities_fa_data = []
            if cities_fa_file and os.path.exists(cities_fa_file):
                cities_fa_data = self._load_json(cities_fa_file)
        except Exception as e:
            raise CommandError(f"Failed to read input JSON files: {e}")
        
        states_fa_by_id = self._build_id_to_fa_map(states_fa_data)
        cities_fa_by_id = self._build_id_to_fa_map(cities_fa_data)

        if states_fa_by_id or cities_fa_by_id:
            self.stdout.write(self.style.WARNING(
                "Using FA names from *_fa.json where available; falling back to translator only when missing."
            ))
        else:
            self.stdout.write(self.style.WARNING(
                "No *_fa.json provided/found for states or cities — will fall back to translation for those."
            ))
        translator = build_translator()

        City.objects.all().delete()
        State.objects.all().delete()
        Country.objects.all().delete()
        self.stdout.write(self.style.WARNING("Cleared existing location data."))

        country_by_old_id = {}
        created_countries = 0
        for c in countries_data:
            if not isinstance(c, dict):
                continue
            en_name = (c.get("name") or "").strip()
            old_id = c.get("id")
            if not en_name or old_id is None:
                continue

            fa_name = self._safe_fa_from_country(c, en_name, translator)
            phone_code = (c.get("phonecode") or "").strip()

            country = Country.objects.create(phone_code=phone_code)
            self._set_name(country, "en", en_name)
            self._set_name(country, "fa", fa_name)

            try:
                country_by_old_id[int(old_id)] = country
            except Exception:
                continue
            created_countries += 1

        self.stdout.write(self.style.SUCCESS(f"Imported {created_countries} countries (en + fa)."))

        state_by_old_id = {}
        created_states = 0
        missing_state_fa = 0

        for s in states_en_data:
            if not isinstance(s, dict):
                continue
            en_name = (s.get("name") or "").strip()
            old_id = s.get("id")
            old_country_id = s.get("country_id")
            if not en_name or old_id is None or old_country_id is None:
                continue

            try:
                old_id_int = int(old_id)
                old_country_id_int = int(old_country_id)
            except Exception:
                continue

            country = country_by_old_id.get(old_country_id_int)
            if not country:
                continue

            fa_name = states_fa_by_id.get(old_id_int)
            if not fa_name:
                missing_state_fa += 1
                fa_name = translator.translate(en_name)

            state = State.objects.create(country=country)
            self._set_name(state, "en", en_name)
            self._set_name(state, "fa", fa_name)

            state_by_old_id[old_id_int] = state
            created_states += 1

        self.stdout.write(self.style.SUCCESS(f"Imported {created_states} states (en + fa)."))
        if missing_state_fa:
            self.stdout.write(self.style.WARNING(
                f"States missing FA in file: {missing_state_fa} — filled via translator."
            ))

        created_cities = 0
        missing_city_fa = 0
        t0 = time.time()
        total = len(cities_en_data)

        for idx, ct in enumerate(cities_en_data, start=1):
            if not isinstance(ct, dict):
                continue
            en_name = (ct.get("name") or "").strip()
            old_state_id = ct.get("state_id")
            old_id = ct.get("id")
            if not en_name or old_state_id is None or old_id is None:
                continue

            try:
                old_state_id_int = int(old_state_id)
                old_id_int = int(old_id)
            except Exception:
                continue

            state = state_by_old_id.get(old_state_id_int)
            if not state:
                continue

            fa_name = cities_fa_by_id.get(old_id_int)
            if not fa_name:
                missing_city_fa += 1
                fa_name = translator.translate(en_name)

            city = City.objects.create(state=state)
            self._set_name(city, "en", en_name)
            self._set_name(city, "fa", fa_name)

            created_cities += 1
            if idx % max(1, city_batch) == 0:
                dt = time.time() - t0
                self.stdout.write(
                    f"Imported cities: {idx}/{total} (created: {created_cities}, {dt:0.1f}s)"
                )

        self.stdout.write(self.style.SUCCESS(f"Successfully imported all cities (created: {created_cities})."))
        if missing_city_fa:
            self.stdout.write(self.style.WARNING(
                f"Cities missing FA in file: {missing_city_fa} — filled via translator."
            ))
        self.stdout.write(self.style.SUCCESS("All locations imported with English and Persian translations."))
