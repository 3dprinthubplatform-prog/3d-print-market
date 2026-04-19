/*
  # Create news table

  ## Summary
  Creates a news/articles table for the PrintHub UA platform.

  ## New Tables
  - `news`
    - `id` (uuid, primary key)
    - `slug` (text, unique) - URL-friendly identifier
    - `title` (text) - Article title
    - `excerpt` (text) - Short description shown in list
    - `content` (text) - Full article content (HTML/markdown)
    - `image_url` (text) - Cover image URL
    - `category` (text) - One of: Новини, Технології, 3D-принтери, Виставки, Бізнес, Матеріали
    - `author` (text) - Author name
    - `status` (text) - 'published' or 'draft'
    - `published_at` (timestamptz) - Publication date
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ## Security
  - Enable RLS on `news` table
  - Public SELECT policy for published articles only
  - No insert/update/delete for public users (admin-only via service role)

  ## Indexes
  - Index on status for fast filtering
  - Index on slug for fast lookups
  - Index on category for filtering
  - Index on published_at for sorting
*/

CREATE TABLE IF NOT EXISTS news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  excerpt text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Новини',
  author text NOT NULL DEFAULT 'Редакція PrintHub',
  status text NOT NULL DEFAULT 'draft',
  published_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE news ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published news"
  ON news FOR SELECT
  USING (status = 'published');

CREATE INDEX IF NOT EXISTS idx_news_status ON news(status);
CREATE INDEX IF NOT EXISTS idx_news_slug ON news(slug);
CREATE INDEX IF NOT EXISTS idx_news_category ON news(category);
CREATE INDEX IF NOT EXISTS idx_news_published_at ON news(published_at DESC);

INSERT INTO news (slug, title, excerpt, content, image_url, category, author, status, published_at) VALUES
(
  'fdm-vs-resin-2025',
  'FDM проти Resin: який 3D-принтер обрати у 2025 році',
  'Порівняння двох основних технологій 3D-друку: FDM та Resin. Розбираємо переваги, недоліки та для яких завдань підходить кожна з них.',
  '<p>Ринок 3D-принтерів у 2025 році пропонує широкий вибір пристроїв для різних завдань. Дві найпопулярніші технології — FDM (Fused Deposition Modeling) та Resin (SLA/MSLA) — мають свої сильні і слабкі сторони.</p>
<h2>FDM принтери</h2>
<p>FDM-принтери плавлять пластикову нитку (філамент) і пошарово наносять матеріал для створення деталі. Це найпоширеніша і найдоступніша технологія для домашнього використання.</p>
<p><strong>Переваги FDM:</strong></p>
<ul>
<li>Доступна ціна — від $200</li>
<li>Широкий вибір матеріалів: PLA, ABS, PETG, TPU, Nylon</li>
<li>Великий робочий об''єм</li>
<li>Проста підтримка і ремонт</li>
</ul>
<p><strong>Недоліки FDM:</strong></p>
<ul>
<li>Видимі шари на поверхні</li>
<li>Нижча деталізація порівняно з Resin</li>
</ul>
<h2>Resin принтери</h2>
<p>Resin-принтери (SLA, MSLA, DLP) використовують рідку фотополімерну смолу, яку засвічують ультрафіолетовим світлом. Результат — неймовірна деталізація і гладка поверхня.</p>
<p><strong>Переваги Resin:</strong></p>
<ul>
<li>Висока деталізація і гладкість поверхні</li>
<li>Ідеально для дрібних деталей, фігурок, ювелірних виробів</li>
<li>Точність до 0.05 мм</li>
</ul>
<p><strong>Недоліки Resin:</strong></p>
<ul>
<li>Потребує пост-обробки (промивання, засвічування)</li>
<li>Смола токсична, потрібна вентиляція</li>
<li>Менший робочий об''єм</li>
</ul>
<h2>Висновок</h2>
<p>Якщо вам потрібні великі функціональні деталі — обирайте FDM. Якщо потрібна висока деталізація для фігурок, ювелірних виробів чи медичних моделей — Resin ваш вибір.</p>',
  'https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Технології',
  'Андрій Коваль',
  'published',
  now() - interval '2 days'
),
(
  'bambu-lab-x1-carbon-review',
  'Bambu Lab X1 Carbon — революція в домашньому 3D-друці',
  'Детальний огляд Bambu Lab X1 Carbon — одного з найшвидших FDM-принтерів 2024-2025 року з автоматичним калібруванням та мультиколірним друком.',
  '<p>Bambu Lab X1 Carbon — це не просто 3D-принтер. Це новий стандарт у домашньому та напівпрофесійному 3D-друці. Bambu Lab вийшли на ринок у 2022 році і вже встигли змінити уявлення про те, яким повинен бути сучасний принтер.</p>
<h2>Технічні характеристики</h2>
<ul>
<li>Швидкість друку: до 500 мм/с</li>
<li>Прискорення: до 20 000 мм/с²</li>
<li>Робоча зона: 256×256×256 мм</li>
<li>Підтримка AMS (автоматична система подачі філаменту)</li>
<li>Вбудована камера та AI-моніторинг</li>
</ul>
<h2>Автоматичне калібрування</h2>
<p>Одна з найбільших переваг X1 Carbon — повністю автоматичне калібрування. Принтер сам вирівнює стіл, калібрує Flow Rate і навіть коригує поведінку філаменту завдяки датчикам і штучному інтелекту.</p>
<h2>AMS система</h2>
<p>Система Automatic Material System дозволяє друкувати до 16 кольорів в одній моделі без ручної заміни філаменту. Для ринку 3D-фігурок і декору — це справжня революція.</p>
<h2>Висновок</h2>
<p>Bambu Lab X1 Carbon — найкращий вибір для тих, хто хоче максимальну продуктивність і мінімум головного болю з налаштуваннями. Ціна ~$1199 повністю виправдана якістю.</p>',
  'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=800',
  '3D-принтери',
  'Марина Петренко',
  'published',
  now() - interval '5 days'
),
(
  'ukraine-3d-print-market-2025',
  'Ринок 3D-друку в Україні 2025: тенденції та можливості',
  'Аналіз поточного стану ринку 3D-друку в Україні, основних гравців, попиту та перспектив для бізнесу на 3D-принтерах.',
  '<p>Ринок 3D-друку в Україні продовжує активно зростати навіть в умовах воєнного часу. Попит на 3D-друковані деталі, протези, запчастини та декор залишається стабільно високим.</p>
<h2>Основні сегменти ринку</h2>
<p><strong>Промисловий 3D-друк</strong> займає найбільшу частку ринку. Підприємства замовляють прототипи, оснащення та запчастини. Середній чек — від 5000 грн.</p>
<p><strong>Медичний 3D-друк</strong> активно розвивається. Виготовлення протезів, ортезів та медичних моделей стало одним з найбільш затребуваних напрямків.</p>
<p><strong>Споживчий сегмент</strong> — замовлення сувенірів, фігурок, корпусів для електроніки та побутових деталей. Середній чек — 200-800 грн.</p>
<h2>Можливості для виконавців</h2>
<p>Власники 3D-принтерів мають реальну можливість отримувати стабільний дохід. За нашими даними, активний виконавець на PrintHub заробляє від 8000 до 25000 грн/місяць.</p>
<h2>Прогноз на 2025-2026</h2>
<p>Очікується зростання ринку на 35-40% у 2025 році. Основними драйверами є відновлення промисловості, розвиток медичного напрямку та зростання попиту на локальне виробництво.</p>',
  'https://images.pexels.com/photos/3912981/pexels-photo-3912981.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Бізнес',
  'Дмитро Шевченко',
  'published',
  now() - interval '8 days'
),
(
  'petg-vs-pla-materials-guide',
  'PETG vs PLA: який матеріал обрати для вашого проєкту',
  'Повне порівняння PLA та PETG філаментів: фізичні властивості, температура друку, міцність, застосування та поради щодо налаштувань принтера.',
  '<p>Вибір правильного матеріалу — одне з найважливіших рішень при 3D-друці. PLA та PETG — два найпопулярніших філаменти для FDM-принтерів. Розберемо детально, чим вони відрізняються.</p>
<h2>PLA (Polylactic Acid)</h2>
<p>PLA — найпопулярніший матеріал для початківців і не тільки. Виготовляється з кукурудзяного крохмалю або цукрового очерету, тому є екологічно чистим.</p>
<p><strong>Характеристики PLA:</strong></p>
<ul>
<li>Температура друку: 190-220°C</li>
<li>Не потребує підігрівного столу</li>
<li>Висока жорсткість</li>
<li>Низька термостійкість (деформується при 60°C)</li>
<li>Добре деталізує дрібні елементи</li>
</ul>
<h2>PETG (Polyethylene Terephthalate Glycol)</h2>
<p>PETG — чудовий баланс між PLA і ABS. Поєднує легкість друку PLA з хімічною стійкістю ABS.</p>
<p><strong>Характеристики PETG:</strong></p>
<ul>
<li>Температура друку: 230-250°C</li>
<li>Термостійкість до 80°C</li>
<li>Висока міцність на розрив</li>
<li>Гнучкість без крихкості</li>
<li>Харчовий контакт (деякі марки)</li>
</ul>
<h2>Коли використовувати PLA?</h2>
<p>PLA ідеально підходить для: фігурок, декору, прототипів, навчальних моделей, архітектурних макетів.</p>
<h2>Коли використовувати PETG?</h2>
<p>PETG краще обирати для: функціональних деталей, корпусів електроніки, деталей автомобілів, контейнерів для їжі, кріплень і тримачів.</p>',
  'https://images.pexels.com/photos/4492126/pexels-photo-4492126.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Матеріали',
  'Олена Бондар',
  'published',
  now() - interval '12 days'
),
(
  'formnext-2024-highlights',
  'Formnext 2024: найцікавіші новинки виставки адитивного виробництва',
  'Огляд найважливіших анонсів та трендів з Formnext 2024 — найбільшої у світі виставки адитивного виробництва та 3D-друку.',
  '<p>Formnext 2024 у Франкфурті-на-Майні зібрав понад 800 учасників з 60 країн. Виставка традиційно є головною сценою для анонсів у сфері адитивного виробництва. Розглянемо ключові тренди і новинки.</p>
<h2>Прискорення промислового 3D-друку</h2>
<p>Багато виробників представили принтери нового покоління з вдвічі вищою швидкістю друку. Desktop Metal, Markforged та EOS показали системи, здатні конкурувати з традиційним виробництвом за вартістю деталі.</p>
<h2>Нові матеріали</h2>
<p>Одним з головних трендів стало розширення каталогу матеріалів. Особливу увагу привернули:</p>
<ul>
<li>Вуглецеве волокно (carbon fiber) для FDM-принтерів</li>
<li>Нові high-temperature полімери (PEEK, ULTEM)</li>
<li>Металеві порошки для SLS нового покоління</li>
<li>Біосумісні матеріали для медицини</li>
</ul>
<h2>AI у 3D-друці</h2>
<p>Штучний інтелект активно інтегрується в усі аспекти адитивного виробництва: від оптимізації підтримок і орієнтації деталей до моніторингу якості в реальному часі.</p>
<h2>Тренд на замкнений цикл виробництва</h2>
<p>Все більше компаній представляли рішення для переробки матеріалів та sustainability у 3D-друці. Екологічна відповідальність стає конкурентною перевагою.</p>
<h2>Підсумок</h2>
<p>Formnext 2024 підтвердив: адитивне виробництво виходить за межі прототипування і стає повноцінним інструментом серійного виробництва.</p>',
  'https://images.pexels.com/photos/3861972/pexels-photo-3861972.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Виставки',
  'Ігор Мельник',
  'published',
  now() - interval '20 days'
)
ON CONFLICT (slug) DO NOTHING;
