from django.core.management.base import BaseCommand
from django.apps import apps
from parler.utils.context import switch_language

def Service():
    return apps.get_model("services", "Service")

def Tag():
    return apps.get_model("services", "Tag")

def get_or_create_tag(en, fa, dry=False):
    T = Tag()
    obj = T.objects.filter(translations__tag_name=en).first()
    if obj:
        if not dry:
            with switch_language(obj, "fa"):
                obj.tag_name = fa
                obj.save()
        return obj, False
    if dry:
        print(f"[dry-run] create tag: {en} / {fa}")
        return None, True
    obj = T()
    with switch_language(obj, "en"):
        obj.tag_name = en
        obj.save()
    with switch_language(obj, "fa"):
        obj.tag_name = fa
        obj.save()
    return obj, True

def upsert_service(en_title, fa_title, en_desc, fa_desc, tag_pairs, overwrite=False, dry=False):
    S = Service()
    obj = S.objects.filter(translations__title=en_title).first()

    created = False
    if not obj:
        if dry:
            print(f"[dry-run] create service: {en_title}")
            return None, True
        obj = S()
        created = True

    if not dry:
        with switch_language(obj, "en"):
            obj.title = en_title
            if overwrite or created or not getattr(obj, "description", ""):
                obj.description = en_desc
            obj.save()
        with switch_language(obj, "fa"):
            obj.title = fa_title
            if overwrite or created or not getattr(obj, "description", ""):
                obj.description = fa_desc
            obj.save()

        tags = []
        for en_tag, fa_tag in tag_pairs:
            t, _ = get_or_create_tag(en_tag, fa_tag, dry=False)
            tags.append(t)
        obj.tags.set(tags)  

    return obj, created

SERVICES = [
    {
        "en_title": "Machining & Components",
        "fa_title": "ماشین‌کاری و ساخت قطعات",
        "en_desc": (
            "Precision metal component fabrication and assembly: welded parts, supports and frames, "
            "industrial doors, and tank parts; surface preparation and industrial painting as required."
        ),
        "fa_desc": (
            "ساخت دقیق قطعات و مجموعه‌های فلزی شامل جوشکاری قطعات، ساپورت‌ها و فریم‌ها، "
            "درب‌های صنعتی و قطعات مخزن؛ به‌همراه آماده‌سازی سطح و رنگ‌آمیزی صنعتی در صورت نیاز."
        ),
        "tags": [
            ("Fabrication", "ساخت"),
            ("Welding", "جوشکاری"),
            ("Industrial Doors", "درب صنعتی"),
            ("Tank Parts", "قطعات مخزن"),
            ("Painting", "رنگ‌آمیزی"),
        ],
    },
    {
        "en_title": "Piping & Mechanical",
        "fa_title": "پایپینگ و مکانیک",
        "en_desc": (
            "End-to-end UG/AG piping and mechanical works: fit-up, thread & weld, coating & wrapping, "
            "sandblast/paint, trenching/backfill, pipe supports, NDT, hydrotest/test packages, valve install and handover."
        ),
        "fa_desc": (
            "اجرای کامل پایپینگ دفنی و روزمینی و کارهای مکانیکی: مونتاژ، دنده‌زنی و جوشکاری، "
            "پوشش و نوارپیچی، سندبلاست/رنگ، ترانشه‌کنی و بکفیل، ساپورت‌گذاری، آزمون‌های غیرمخرب و هیدروتست/تست‌پک، "
            "نصب شیرآلات و تحویل نهایی."
        ),
        "tags": [
            ("Piping", "خطوط لوله"),
            ("Trenching & Backfill", "ترانشه و بکفیل"),
            ("Pipe Supports", "ساپورت"),
            ("NDT", "بازرسی غیرمخرب"),
            ("Hydrotest", "هیدروتست"),
            ("Coating & Wrapping", "پوشش و نوارپیچی"),
            ("Valves", "شیرآلات"),
        ],
    },
    {
        "en_title": "Steel Structures & Tanks",
        "fa_title": "سازه‌های فلزی و مخازن",
        "en_desc": (
            "Design–fabrication–erection of steel structures (frames, jump-overs, pump shelters, ladders), "
            "sheds, industrial doors, and metal tanks for industrial facilities."
        ),
        "fa_desc": (
            "طراحی، ساخت و نصب سازه‌های فلزی (فریم‌ها، گذرگاه‌ها، سایبان پمپ، نردبان)، "
            "سوله، درب‌های صنعتی و مخازن فلزی برای واحدهای صنعتی."
        ),
        "tags": [
            ("Steel Structures", "سازه فلزی"),
            ("Frames & Ladders", "فریم و نردبان"),
            ("Sheds", "سوله"),
            ("Tanks", "مخازن"),
            ("Industrial Doors", "درب صنعتی"),
        ],
    },
    {
        "en_title": "Civil & Architecture",
        "fa_title": "عمرانی و معماری",
        "en_desc": (
            "Foundations and walls, manholes and trenches, paving, duct banks, precast works and full buildings; "
            "architectural works and finishes for building projects."
        ),
        "fa_desc": (
            "اجرای فونداسیون و دیوار، منهول و ترانشه، روسازی و کف‌سازی، داکت‌بانک، قطعات پیش‌ساخته و احداث کامل ساختمان؛ "
            "به‌همراه عملیات معماری و نازک‌کاری."
        ),
        "tags": [
            ("Foundations", "فونداسیون"),
            ("Trenching", "ترانشه"),
            ("Paving", "روسازی"),
            ("Duct Bank", "داکت‌بانک"),
            ("Buildings", "ساختمان"),
        ],
    },
    {
        "en_title": "E&I & Automation",
        "fa_title": "برق، ابزار دقیق و اتوماسیون",
        "en_desc": (
            "Electrical and instrumentation works plus industrial automation: monitoring and sensors, PLC/HMI/servo/AC-DC "
            "drives and motion control, pneumatics and hydraulics; fabrication of electrical panels and plant wiring."
        ),
        "fa_desc": (
            "اجرای برق و ابزار دقیق و اتوماسیون صنعتی: پایش و سنسورها، PLC/HMI/سروو/درایوهای AC و DC و کنترل حرکت، "
            "سامانه‌های پنوماتیک و هیدرولیک؛ ساخت تابلو برق و سیم‌کشی کارخانه."
        ),
        "tags": [
            ("PLC & HMI", "PLC و HMI"),
            ("Electrical Panels", "تابلو برق"),
            ("Instrumentation", "ابزار دقیق"),
            ("Monitoring", "پایش"),
            ("Drives & Motion", "درایو و موشن"),
            ("Wiring & Cabling", "سیم‌کشی و کابل‌کشی"),
        ],
    },
    {
        "en_title": "Turnkey & Consulting",
        "fa_title": "کلیددر‌دست و مشاوره",
        "en_desc": (
            "Design–build and commissioning of factories (incl. GMP layouts), procurement engineering, production optimization "
            "and training; consulting & QA/inspection during fabrication and installation."
        ),
        "fa_desc": (
            "طراحی، ساخت و راه‌اندازی کارخانه‌ها (از جمله چیدمان‌های GMP)، مهندسی خرید، بهینه‌سازی تولید و آموزش؛ "
            "همچنین مشاوره و کنترل کیفیت/بازرسی حین ساخت و نصب."
        ),
        "tags": [
            ("Turnkey", "کلیددر‌دست"),
            ("Commissioning", "راه‌اندازی"),
            ("GMP", "GMP"),
            ("Utilities", "یوتیلیتی"),
            ("Quality Assurance", "کنترل کیفیت"),
            ("Training", "آموزش"),
        ],
    },
]

class Command(BaseCommand):
    help = "Seed 6 services with EN/FA translations and attach (EN/FA) tags. Idempotent."

    def add_arguments(self, parser):
        parser.add_argument("--overwrite", action="store_true", help="Overwrite descriptions and reset tags")
        parser.add_argument("--dry-run", action="store_true", help="Print actions only")

    def handle(self, *args, **opts):
        overwrite = opts["overwrite"]
        dry = opts["dry_run"]

        for s in SERVICES:
            obj, created = upsert_service(
                s["en_title"], s["fa_title"], s["en_desc"], s["fa_desc"], s["tags"],
                overwrite=overwrite, dry=dry
            )
            state = "created" if created else ("updated" if not dry else "would update")
            print(f"{state:8} service -> {s['en_title']}")
        if dry:
            print("\n[dry-run] Nothing written.")
        else:
            print("\nDone seeding services and tags.")
