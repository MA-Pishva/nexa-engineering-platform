from django.core.management.base import BaseCommand
from django.apps import apps
from parler.utils.context import switch_language

def M_Project():
    return apps.get_model("projects", "Project")

def M_ProjectChallenge():
    return apps.get_model("projects", "ProjectChallenge")

def M_ProjectSolution():
    return apps.get_model("projects", "ProjectSolution")

def M_ProjectResult():
    return apps.get_model("projects", "ProjectResult")

def M_ProjectTechnology():
    return apps.get_model("projects", "ProjectTechnology")

def M_Service():
    return apps.get_model("services", "Service")

def get_service_by_en_title(title_en):
    return M_Service().objects.filter(translations__title=title_en).first()

def set_dual(obj, en_fields: dict, fa_fields: dict):
    with switch_language(obj, "en"):
        for k, v in en_fields.items():
            setattr(obj, k, v)
        obj.save()
    with switch_language(obj, "fa"):
        for k, v in fa_fields.items():
            setattr(obj, k, v)
        obj.save()

def add_bullets(model_cls, project_obj, bullets):
    for b in bullets:
        row = model_cls(project=project_obj)
        with switch_language(row, "en"):
            row.description = b["en"]
            row.save()
        with switch_language(row, "fa"):
            row.description = b["fa"]
            row.save()

def add_technologies(project_obj, techs, overwrite=False):
    PT = M_ProjectTechnology()
    if overwrite:
        project_obj.technologies.all().delete()

    for t in techs:
        # idempotent: skip if a technology with same EN name already exists for this project
        exists = project_obj.technologies.filter(translations__name=t["en"]).exists()
        if exists:
            continue
        row = PT(project=project_obj)
        with switch_language(row, "en"):
            row.name = t["en"]
            row.save()
        with switch_language(row, "fa"):
            row.name = t["fa"]
            row.save()

PROJECTS = [
    {
        "service": "Piping & Mechanical",
        "en": {
            "title": "Makran Petrochemical — Piping Execution & Commissioning",
            "category": "Petrochemical",
            "location": "Chabahar, Iran",
            "description": "Execution, QC and commissioning of UG/AG pipelines with NDT and hydrotesting.",
            "client": "Farassan (Omid Pars) / Makran Petrochemical",
        },
        "fa": {
            "title": "پتروشیمی مکران — اجرای پایپینگ و راه‌اندازی",
            "category": "پتروشیمی",
            "location": "چابهار، ایران",
            "description": "اجرای پایپینگ دفنی و روزمینی، کنترل کیفیت و راه‌اندازی همراه با NDT و تست هیدرواستاتیک.",
            "client": "فرآسان (امید پارس) / پتروشیمی مکران",
        },
        "challenges": [
            {"en": "Quality control and documentation across UG/AG lines", "fa": "کنترل کیفیت و مستندسازی خطوط دفنی و روزمینی"},
            {"en": "Pressure integrity before tie-in and start-up", "fa": "تضمین فشار و آب‌بندی پیش از اتصال و راه‌اندازی"},
            {"en": "Coordinating trenching/backfill with parallel works", "fa": "هماهنگی ترانشه و بکفیل با فعالیت‌های موازی"},
        ],
        "solutions": [
            {"en": "Full NDT and hydrotest with formal test packages", "fa": "اجرای کامل NDT و هیدروتست با پکیج‌های تست رسمی"},
            {"en": "Phased trenching/backfill and reinstatement", "fa": "ترانشه‌کنی/بکفیل مرحله‌ای و بازسازی مسیر"},
            {"en": "Coating & wrapping; sandblast and paint per spec", "fa": "پوشش و نوارپیچی؛ سندبلاست و رنگ طبق مشخصات"},
        ],
        "results": [
            {"en": "Lines pressure-tested with no leaks", "fa": "خطوط بدون نشتی با موفقیت تست فشار شدند"},
            {"en": "Documentation accepted; handover completed", "fa": "مستندات تأیید شد و تحویل کار انجام گرفت"},
            {"en": "Systems commissioned and ready for operation", "fa": "سیستم‌ها راه‌اندازی و آماده بهره‌برداری شدند"},
        ],
        "technologies": [
            {"en": "UG/AG Piping", "fa": "پایپینگ دفنی/روزمینی"},
            {"en": "NDT", "fa": "بازرسی غیرمخرب (NDT)"},
            {"en": "Hydrotesting", "fa": "تست هیدرواستاتیک"},
            {"en": "Coating & Wrapping", "fa": "پوشش و نوارپیچی"},
            {"en": "Sandblasting & Painting", "fa": "سندبلاست و رنگ"},
        ],
    },
    {
        "service": "Turnkey & Consulting",
        "en": {
            "title": "Chadormalu – NAPCO Ferroalloy — Factory Utilities & Commissioning",
            "category": "Industrial / Metals",
            "location": "Iran",
            "description": "Turnkey utilities (compressed air, hot/cold water, double-wall piping, insulation) and staged commissioning to first product.",
            "client": "Chadormalu – NAPCO",
        },
        "fa": {
            "title": "چادرملو – ناپکو — تأسیسات کارخانه و راه‌اندازی",
            "category": "صنعتی / فلزات",
            "location": "ایران",
            "description": "اجرای کلیددر‌دست تأسیسات شامل هوای فشرده، آب گرم/سرد، پایپینگ دوجداره و عایق‌کاری؛ راه‌اندازی مرحله‌ای تا تولید اولین محصول.",
            "client": "چادرملو – ناپکو",
        },
        "challenges": [
            {"en": "Commissioning multiple utilities across new units", "fa": "راه‌اندازی همزمان چندین سرویس در واحدهای جدید"},
            {"en": "Parallel construction while installing production equipment", "fa": "اجرای موازی ساخت با نصب تجهیزات تولید"},
            {"en": "Handover readiness for first-product run", "fa": "آمادگی تحویل برای تولید نخستین محصول"},
        ],
        "solutions": [
            {"en": "Complete utilities incl. compressed air, hot/cold water, double-wall piping, insulation", "fa": "اجرای کامل سرویس‌ها شامل هوای فشرده، آب گرم/سرد، پایپینگ دوجداره و عایق‌کاری"},
            {"en": "Structured pre-commissioning/commissioning and staged start-up", "fa": "چک‌لیست‌های پیش‌راه‌اندازی/راه‌اندازی و استارت‌آپ مرحله‌ای"},
            {"en": "Delivered labs, technical warehouse, loading bay and ancillaries", "fa": "تحویل آزمایشگاه، انبار فنی، سوله بارگیری و ساختمان‌های جانبی"},
        ],
        "results": [
            {"en": "Stable utilities supporting production", "fa": "سرویس‌های پایدار در خدمت تولید"},
            {"en": "Factory commissioned to first product", "fa": "کارخانه تا تولید اولین محصول راه‌اندازی شد"},
            {"en": "Support facilities delivered and operational", "fa": "امکانات پشتیبان تحویل و عملیاتی شد"},
        ],
        "technologies": [
            {"en": "Compressed Air System", "fa": "سیستم هوای فشرده"},
            {"en": "Hot/Cold Water Piping", "fa": "لوله‌کشی آب گرم/سرد"},
            {"en": "Double-Wall Piping", "fa": "پایپینگ دوجداره"},
            {"en": "Insulation", "fa": "عایق‌کاری"},
            {"en": "HVAC & Electrical Panels", "fa": "تهویه مطبوع و تابلوهای برق"},
        ],
    },
    {
        "service": "Turnkey & Consulting",
        "en": {
            "title": "Abnoos Shargh Pouya — Drinking Water Plant Utilities",
            "category": "Water / Beverage",
            "location": "Iran",
            "description": "Utilities for potable-water production including desalination, compressors and piping with insulation.",
            "client": "Abnoos Shargh Pouya",
        },
        "fa": {
            "title": "ابنوس شرق پویا — تأسیسات کارخانه آب آشامیدنی",
            "category": "آب و نوشیدنی",
            "location": "ایران",
            "description": "تأسیسات تولید آب آشامیدنی شامل آب‌شیرین‌کن، کمپرسورها و لوله‌کشی عایق‌کاری‌شده.",
            "client": "ابنوس شرق پویا",
        },
        "challenges": [
            {"en": "Hygienic utilities for bottled-water production", "fa": "تأسیسات بهداشتی برای تولید آب آشامیدنی"},
            {"en": "Integrate desalination and compressors with process lines", "fa": "ادغام آب‌شیرین‌کن و کمپرسورها با خطوط فرآیند"},
            {"en": "Reliability and cleanliness requirements", "fa": "الزامات پایداری و تمیزی"},
        ],
        "solutions": [
            {"en": "Installed compressed air, hot/cold water and double-wall piping with insulation", "fa": "نصب هوای فشرده، آب گرم/سرد و پایپینگ دوجداره با عایق"},
            {"en": "Set up desalination unit and plant utilities", "fa": "راه‌اندازی واحد آب‌شیرین‌کن و سرویس‌های کارخانه"},
            {"en": "Commissioned lines to stable operation", "fa": "راه‌اندازی خطوط تا رسیدن به عملکرد پایدار"},
        ],
        "results": [
            {"en": "Potable-water plant operational", "fa": "کارخانه آب آشامیدنی عملیاتی شد"},
            {"en": "Utilities meeting production demand", "fa": "تأسیسات نیاز تولید را پوشش داد"},
            {"en": "Successful start-up to final product", "fa": "استارت‌آپ موفق تا محصول نهایی"},
        ],
        "technologies": [
            {"en": "Desalination Unit", "fa": "واحد آب‌شیرین‌کن"},
            {"en": "Compressed Air", "fa": "هوای فشرده"},
            {"en": "Double-Wall Piping", "fa": "پایپینگ دوجداره"},
            {"en": "Insulation", "fa": "عایق‌کاری"},
            {"en": "HVAC & Lighting", "fa": "تهویه مطبوع و روشنایی"},
        ],
    },
    {
        "service": "Civil & Architecture",
        "en": {
            "title": "Royal Tower (Shahrak-e Gharb, Tehran) — Civil Works & Ops Staffing",
            "category": "Building",
            "location": "Tehran, Iran",
            "description": "Urban high-rise civil package and on-site operational manpower with HSE/logistics controls.",
            "client": "Royal Tower",
        },
        "fa": {
            "title": "برج رویال (شهرک غرب) — عملیات عمرانی و نیروی بهره‌برداری",
            "category": "ساختمانی",
            "location": "تهران، ایران",
            "description": "اجرای پکیج عمرانی برج و تأمین نیروی بهره‌برداری با کنترل‌های HSE و لجستیک.",
            "client": "برج رویال",
        },
        "challenges": [
            {"en": "Urban high-rise works with minimal disruption", "fa": "اجرای پروژه مرتفع شهری با کمترین اختلال"},
            {"en": "Transition from construction to operations", "fa": "گذار از ساخت به بهره‌برداری"},
            {"en": "Multi-discipline coordination on a live site", "fa": "هماهنگی چندرشته‌ای در سایت فعال"},
        ],
        "solutions": [
            {"en": "Delivered core civil scope aligned to schedule", "fa": "تحویل محدوده عمرانی اصلی طبق برنامه"},
            {"en": "Provided skilled operational manpower", "fa": "تأمین نیروی انسانی عملیاتی متخصص"},
            {"en": "On-site HSE and logistics controls", "fa": "کنترل‌های ایمنی و لجستیک در محل"},
        ],
        "results": [
            {"en": "Civil package delivered to spec", "fa": "پکیج عمرانی طبق مشخصات تحویل شد"},
            {"en": "Smooth transition into operations", "fa": "گذار روان به فاز بهره‌برداری"},
            {"en": "Reduced downtime during handover", "fa": "کاهش توقف‌ها هنگام تحویل"},
        ],
        "technologies": [
            {"en": "Foundations", "fa": "فونداسیون"},
            {"en": "Manholes & Duct Bank", "fa": "منهول و داکت‌بانک"},
            {"en": "Trenching & Backfill", "fa": "ترانشه‌کنی و بکفیل"},
            {"en": "Paving", "fa": "کف‌سازی/پیوینگ"},
        ],
    },
    {
        "service": "Turnkey & Consulting",
        "en": {
            "title": "KimiaFarmed Lotus — Pharmaceutical Factory Utilities",
            "category": "Pharmaceutical",
            "location": "Iran",
            "description": "GMP-aligned utilities and buildings, inspections and documentation for clean areas and start-up readiness.",
            "client": "KimiaFarmed Lotus",
        },
        "fa": {
            "title": "کیمیافارمد لوتوس — تأسیسات کارخانه دارویی",
            "category": "داروسازی",
            "location": "ایران",
            "description": "اجرای تأسیسات و ساختمان‌های منطبق با GMP و آماده‌سازی برای نصب تجهیزات و راه‌اندازی.",
            "client": "کیمیافارمد لوتوس",
        },
        "challenges": [
            {"en": "GMP-aligned utilities and clean areas", "fa": "تأسیسات و فضاهای منطبق با GMP"},
            {"en": "Compliance during building/utility works", "fa": "رعایت الزامات کیفی هنگام اجرای ساختمان و تأسیسات"},
            {"en": "Readiness for equipment installation and start-up", "fa": "آمادگی برای نصب تجهیزات و استارت‌آپ"},
        ],
        "solutions": [
            {"en": "Constructed utilities and buildings using GMP practices", "fa": "احداث تأسیسات و ساختمان‌ها مطابق الزامات GMP"},
            {"en": "Structured inspections & documentation for clean areas", "fa": "بازرسی‌ها و مستندسازی ساختارمند برای فضاهای تمیز"},
            {"en": "Pre-start checks with vendors", "fa": "انجام چک‌های پیش از استارت با تأمین‌کنندگان"},
        ],
        "results": [
            {"en": "Core utilities and buildings completed", "fa": "تأسیسات و ساختمان‌های اصلی تکمیل شد"},
            {"en": "Improved compliance readiness", "fa": "آمادگی انطباقی بهبود یافت"},
            {"en": "Prepared for equipment fit-out and start-up", "fa": "آماده نصب تجهیزات و راه‌اندازی"},
        ],
        "technologies": [
            {"en": "HVAC (Clean Areas)", "fa": "HVAC (فضاهای تمیز)"},
            {"en": "Electrical Panels & Lighting", "fa": "تابلوهای برق و روشنایی"},
            {"en": "Process/Utility Piping", "fa": "لوله‌کشی فرایندی/تأسیساتی"},
            {"en": "Insulation", "fa": "عایق‌کاری"},
        ],
    },
    {
        "service": "E&I & Automation",
        "en": {
            "title": "Saveh Cement Co. — Facilities Build & Plant Modernization",
            "category": "Cement / Industrial",
            "location": "Zarandieh, Markazi, Iran",
            "description": "Building upgrades, maintenance/HSE units, and utilities improvements incl. WWTP, earthing and fire systems.",
            "client": "Saveh Cement Company",
        },
        "fa": {
            "title": "شرکت سیمان ساوه — ساخت تأسیسات و نوسازی کارخانه",
            "category": "سیمان / صنعتی",
            "location": "زرندیه، استان مرکزی، ایران",
            "description": "بهسازی ساختمان‌ها، ایجاد واحدهای نگهداری/HSE و ارتقای سرویس‌ها شامل تصفیه‌خانه، ارتینگ و سیستم‌های حریق.",
            "client": "شرکت سیمان ساوه",
        },
        "challenges": [
            {"en": "Modernize aging assets while maintaining operations", "fa": "نوسازی دارایی‌ها با حفظ تداوم تولید"},
            {"en": "Establish HSE and preventive maintenance systems", "fa": "ایجاد ساختارهای HSE و نگهداری پیشگیرانه"},
            {"en": "Upgrade utilities and fire-protection", "fa": "بهبود سرویس‌ها و سیستم‌های اعلان/اطفا حریق"},
        ],
        "solutions": [
            {"en": "Set up PM shops, electrical/automation sections and HSE unit", "fa": "ایجاد کارگاه‌های PM، واحد برق/اتوماسیون و HSE"},
            {"en": "Upgraded WWTP, earthing, fire alarm/suppression, floors and roofing", "fa": "ارتقای تصفیه‌خانه، ارتینگ، اعلان/اطفای حریق، کف و سقف"},
            {"en": "Built admin/dormitory units; structural upgrades", "fa": "احداث واحدهای اداری/اسکان و بهسازی سازه‌ای"},
        ],
        "results": [
            {"en": "Improved asset reliability and availability", "fa": "افزایش قابلیت اتکا و دسترس‌پذیری تجهیزات"},
            {"en": "Enhanced safety and regulatory compliance", "fa": "بهبود ایمنی و انطباق مقرراتی"},
            {"en": "Expanded site infrastructure supporting operations", "fa": "گسترش زیرساخت سایت در خدمت بهره‌برداری"},
        ],
        "technologies": [
            {"en": "Civil & Structural Works", "fa": "عملیات عمرانی و سازه"},
            {"en": "Fire Alarm/Suppression", "fa": "اعلان/اطفا حریق"},
            {"en": "Earthing", "fa": "ارتینگ"},
            {"en": "Wastewater Treatment", "fa": "تصفیه‌خانه فاضلاب"},
            {"en": "Electrical Upgrades", "fa": "ارتقای الکتریکال"},
        ],
    },
    {
        "service": "Piping & Mechanical",
        "en": {
            "title": "Multi-site Food Industry Factories — Utilities Upgrades",
            "category": "Food & Beverage",
            "location": "Multiple Sites, Iran",
            "description": "HVAC, double-wall piping/insulation, compressor systems, boiler service and start-up support across several plants.",
            "client": "",
        },
        "fa": {
            "title": "کارخانه‌های صنایع غذایی — ارتقای تأسیسات",
            "category": "غذایی و نوشیدنی",
            "location": "چند سایت، ایران",
            "description": "اجرای HVAC، پایپینگ دوجداره و عایق، سیستم‌های کمپرسور و خدمات بویلر در چند کارخانه.",
            "client": "",
        },
        "challenges": [
            {"en": "Standardize upgrades across live factories", "fa": "استانداردسازی ارتقاها در کارخانه‌های فعال"},
            {"en": "Minimize production downtime", "fa": "حداقل‌سازی توقف تولید"},
            {"en": "Improve energy performance of utilities", "fa": "بهبود کارایی انرژی سرویس‌ها"},
        ],
        "solutions": [
            {"en": "Installed HVAC/ducting, double-wall piping and insulation", "fa": "نصب HVAC/داکتینگ، پایپینگ دوجداره و عایق‌کاری"},
            {"en": "Compressor and boiler service with updates", "fa": "سرویس و به‌روزرسانی کمپرسورها و بویلرها"},
            {"en": "Staggered work windows to limit line stoppage", "fa": "برنامه‌ریزی مرحله‌ای برای کاهش توقف خطوط"},
        ],
        "results": [
            {"en": "Lines upgraded with minimal disruption", "fa": "ارتقای خطوط با کمترین اختلال"},
            {"en": "Better thermal and air-handling performance", "fa": "بهبود عملکرد حرارتی و تهویه"},
            {"en": "Reliable start-ups after maintenance", "fa": "استارت‌آپ مطمئن پس از نگهداری"},
        ],
        "technologies": [
            {"en": "HVAC & Ducting", "fa": "HVAC و داکتینگ"},
            {"en": "Double-Wall Piping", "fa": "پایپینگ دوجداره"},
            {"en": "Insulation", "fa": "عایق‌کاری"},
            {"en": "Compressors & Boilers", "fa": "کمپرسورها و بویلرها"},
        ],
    },
    {
        "service": "Civil & Architecture",
        "en": {
            "title": "Zar / Zar Khodro — Demolition, Earthworks & Core Utilities",
            "category": "Industrial / Building",
            "location": "Iran",
            "description": "Controlled demolition and excavation, foundation concreting, and early utilities to enable next phases.",
            "client": "Zar (Zar Khodro)",
        },
        "fa": {
            "title": "زر / زر خودرو — تخریب، خاکبرداری و سرویس‌های پایه",
            "category": "صنعتی / ساختمانی",
            "location": "ایران",
            "description": "تخریب و خاکبرداری برنامه‌ریزی‌شده، اجرای فونداسیون و سرویس‌های اولیه برای فازهای بعدی.",
            "client": "زر (زر خودرو)",
        },
        "challenges": [
            {"en": "Safe demolition and sequencing of site preparation", "fa": "تخریب ایمن و فازبندی آماده‌سازی سایت"},
            {"en": "Early completion of core utilities for follow-on trades", "fa": "تکمیل زودهنگام سرویس‌های پایه برای پیمانکاران بعدی"},
            {"en": "Concrete quality control for foundations", "fa": "کنترل کیفیت بتن فونداسیون"},
        ],
        "solutions": [
            {"en": "Controlled demolition and excavation logistics", "fa": "تخریب کنترل‌شده و لجستیک حفاری"},
            {"en": "Formwork/rebar and concreting for foundations", "fa": "قالب‌بندی/آرماتوربندی و بتن‌ریزی فونداسیون"},
            {"en": "Installed water/sewage/power stubs", "fa": "اجرای انشعابات آب/فاضلاب/برق"},
        ],
        "results": [
            {"en": "Site prepared with utilities ready", "fa": "آماده‌سازی سایت با سرویس‌های آماده"},
            {"en": "Foundations completed to spec", "fa": "فونداسیون طبق مشخصات تکمیل شد"},
            {"en": "Turned over on schedule for next phases", "fa": "تحویل به‌موقع برای مراحل بعدی"},
        ],
        "technologies": [
            {"en": "Demolition & Excavation", "fa": "تخریب و خاکبرداری"},
            {"en": "Rebar & Concrete", "fa": "آرماتور و بتن"},
            {"en": "Water/Sewage/Power Utilities", "fa": "تأسیسات آب/فاضلاب/برق"},
        ],
    },
    {
        "service": "Civil & Architecture",
        "en": {
            "title": "5-Storey Mixed-Use Building — Shiraz",
            "category": "Building",
            "location": "Shiraz, Iran",
            "description": "Full build of a 5-storey mixed-use structure with trade coordination and core & shell QA.",
            "client": "",
        },
        "fa": {
            "title": "ساختمان ۵ طبقه کاربری مختلط — شیراز",
            "category": "ساختمانی",
            "location": "شیراز، ایران",
            "description": "احداث ساختمان پنج‌طبقه با هماهنگی رشته‌ها و کنترل کیفیت اسکلت و سفت‌کاری.",
            "client": "",
        },
        "challenges": [
            {"en": "Deliver structure within urban constraints", "fa": "اجرای سازه در محدودیت‌های شهری"},
            {"en": "Coordinate civil/architecture/MEP", "fa": "هماهنگی عمران/معماری/تأسیسات"},
            {"en": "Maintain structural QA throughout", "fa": "حفظ کنترل کیفیت سازه‌ای"},
        ],
        "solutions": [
            {"en": "Sequenced trade coordination for a 5-storey build", "fa": "هماهنگی مرحله‌ای رشته‌ها برای بنای ۵ طبقه"},
            {"en": "On-site QA documentation for core & shell", "fa": "مستندسازی کنترل کیفیت برای اسکلت و سفت‌کاری"},
            {"en": "Safety and access controls for city site", "fa": "کنترل‌های ایمنی و دسترسی در سایت شهری"},
        ],
        "results": [
            {"en": "Core & shell delivered", "fa": "اسکلت و سفت‌کاری تحویل شد"},
            {"en": "Ready for fit-out/occupancy steps", "fa": "آماده مراحل نازک‌کاری و بهره‌برداری"},
            {"en": "Structural quality targets achieved", "fa": "اهداف کیفی سازه محقق شد"},
        ],
        "technologies": [
            {"en": "Reinforced Concrete", "fa": "بتن مسلح"},
            {"en": "Formwork & Rebar", "fa": "قالب‌بندی و آرماتور"},
            {"en": "Site Logistics", "fa": "لجستیک کارگاهی"},
        ],
    },
    {
        "service": "Piping & Mechanical",
        "en": {
            "title": "Tropical Kish — Hygienic Products Factory Utilities",
            "category": "Hygiene / Consumer",
            "location": "Kish Island, Iran",
            "description": "Utility restoration and modernization in an operating hygienic factory; desalination, compressed air and start-up support.",
            "client": "Tropical Kish",
        },
        "fa": {
            "title": "تروپیکال کیش — تأسیسات کارخانه محصولات بهداشتی",
            "category": "بهداشتی / مصرفی",
            "location": "جزیره کیش، ایران",
            "description": "بازسازی و نوسازی سرویس‌ها در کارخانه فعال؛ شامل آب‌شیرین‌کن، هوای فشرده و پشتیبانی راه‌اندازی.",
            "client": "تروپیکال کیش",
        },
        "challenges": [
            {"en": "Restore/upgrade utilities in an operating factory", "fa": "بازآوری و ارتقای تأسیسات در کارخانه فعال"},
            {"en": "Maintain cleanliness standards during works", "fa": "حفظ استانداردهای بهداشتی حین اجرا"},
            {"en": "Integrate desalination and compressed air with lines", "fa": "ادغام آب‌شیرین‌کن و هوای فشرده با خطوط تولید"},
        ],
        "solutions": [
            {"en": "Interior works and desalination maintenance/procurement", "fa": "کارهای داخلی و نگهداری/تأمین آب‌شیرین‌کن"},
            {"en": "New compressed-air systems; electrical & mechanical works for start-up", "fa": "سیستم‌های جدید هوای فشرده؛ کارهای برقی و مکانیکی برای استارت‌آپ"},
            {"en": "Sequenced execution with production windows", "fa": "اجرای مرحله‌ای هماهنگ با برنامه تولید"},
        ],
        "results": [
            {"en": "Utilities restored and modernized", "fa": "تأسیسات بازآوری و نوسازی شد"},
            {"en": "Production lines started up reliably", "fa": "خطوط تولید با اطمینان راه‌اندازی شدند"},
            {"en": "Improved utility performance and uptime", "fa": "بهبود عملکرد و زمان در دسترس بودن سرویس‌ها"},
        ],
        "technologies": [
            {"en": "Desalination Unit", "fa": "واحد آب‌شیرین‌کن"},
            {"en": "Compressed Air", "fa": "هوای فشرده"},
            {"en": "HVAC & Electrical", "fa": "تهویه مطبوع و الکتریکال"},
            {"en": "Process/Utility Piping", "fa": "لوله‌کشی فرایندی/تأسیساتی"},
        ],
    },
]

class Command(BaseCommand):
    help = "Import 10 projects (EN/FA) with list-style Challenges/Solutions/Results and bilingual Technologies. Idempotent."

    def add_arguments(self, parser):
        parser.add_argument(
            "--overwrite",
            action="store_true",
            help="If project exists, delete and recreate its bullets/technologies."
        )
        parser.add_argument("--dry-run", action="store_true", help="Print actions only")

    def handle(self, *args, **opts):
        overwrite = opts["overwrite"]
        dry = opts["dry_run"]

        missing = []
        for s in {p["service"] for p in PROJECTS}:
            if not get_service_by_en_title(s):
                missing.append(s)
        if missing:
            self.stderr.write(self.style.WARNING(
                "Some services are missing: " + ", ".join(missing) +
                "  -> run: python manage.py seed_services"
            ))

        for item in PROJECTS:
            svc = get_service_by_en_title(item["service"])
            if not svc:
                self.stderr.write(self.style.ERROR(f"Skip project (service not found): {item['en']['title']}"))
                continue

            Project = M_Project()
            proj = Project.objects.filter(translations__title=item["en"]["title"]).first()
            created = False
            if not proj:
                if dry:
                    print(f"[dry-run] create project: {item['en']['title']}")
                    continue
                proj = Project(service=svc)
                proj.save()
                created = True

            if dry:
                print(f"[dry-run] {'create' if created else 'update'} -> {item['en']['title']}")
                continue

            proj.service = svc
            proj.save()
            set_dual(
                proj,
                {"title": item["en"]["title"], "category": item["en"]["category"],
                 "location": item["en"]["location"], "description": item["en"]["description"],
                 "client": item["en"]["client"]},
                {"title": item["fa"]["title"], "category": item["fa"]["category"],
                 "location": item["fa"]["location"], "description": item["fa"]["description"],
                 "client": item["fa"]["client"]},
            )

            if overwrite and not created:
                proj.challenges.all().delete()
                proj.solutions.all().delete()
                proj.results.all().delete()
                proj.technologies.all().delete()

            add_bullets(M_ProjectChallenge(), proj, item["challenges"])
            add_bullets(M_ProjectSolution(),  proj, item["solutions"])
            add_bullets(M_ProjectResult(),    proj, item["results"])

            add_technologies(proj, item.get("technologies", []), overwrite=False)

            print(("created" if created else "updated") + f" -> {item['en']['title']}")

        if dry:
            print("\n[dry-run] Nothing written.")
        else:
            print("\nDone importing projects with technologies.")
