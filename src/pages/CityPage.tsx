import { Link, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { MapPin, Star, Printer, Zap, CheckCircle, Package, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Order, Profile } from '../types/database';

interface CityData {
  name: string;
  nameEn: string;
  title: string;
  description: string;
  benefits: string[];
  imageUrl: string;
}

const citiesData: Record<string, CityData> = {
  kyiv: {
    name: 'Київ',
    nameEn: 'Kyiv',
    title: '3D друк Київ',
    description: 'Замовити 3D друк у Києві швидко та якісно. Знайдіть перевірених виконавців з 3D-принтерами у столиці України. Професійний 3D printing для бізнесу та приватних замовлень.',
    benefits: [
      'Понад 50 виконавців з досвідом 3D друку в Києві',
      'Швидка доставка по місту та області',
      'Широкий вибір матеріалів: PLA, ABS, PETG, TPU, Nylon',
      'Конкурентні ціни від 150 грн за деталь'
    ],
    imageUrl: 'https://images.pexels.com/photos/6419128/pexels-photo-6419128.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  lviv: {
    name: 'Львів',
    nameEn: 'Lviv',
    title: '3D друк Львів',
    description: 'Послуги 3D друку у Львові від професійних виконавців. Замовте 3D printing деталей, прототипів та сувенірів. Якісний друк на 3D-принтері за доступними цінами.',
    benefits: [
      'Більше 30 перевірених виконавців у Львові',
      'Друк складних деталей та прототипів',
      'Можливість термінового виконання замовлень',
      'Безкоштовне консультування по проєктах'
    ],
    imageUrl: 'https://images.pexels.com/photos/5650023/pexels-photo-5650023.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  kharkiv: {
    name: 'Харків',
    nameEn: 'Kharkiv',
    title: '3D друк Харків',
    description: '3D друк на замовлення у Харкові. Професійні майстри з 3D-принтерами виконають замовлення будь-якої складності. 3D printing для промисловості, бізнесу та хобі.',
    benefits: [
      'Досвідчені виконавці з рейтингом 4.5+',
      'Друк функціональних деталей та запчастин',
      'SLA та FDM технології друку',
      'Оплата після отримання та перевірки якості'
    ],
    imageUrl: 'https://images.pexels.com/photos/3861430/pexels-photo-3861430.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  odesa: {
    name: 'Одеса',
    nameEn: 'Odesa',
    title: '3D друк Одеса',
    description: 'Замовити 3D друк в Одесі онлайн. Знайдіть виконавця для друку на 3D-принтері в вашому районі. Якісний 3D printing від приватних майстрів та компаній.',
    benefits: [
      'Виконавці по всіх районах Одеси',
      'Друк декоративних виробів та сувенірів',
      'Прозора система рейтингів та відгуків',
      'Безпечні угоди через платформу'
    ],
    imageUrl: 'https://images.pexels.com/photos/208733/pexels-photo-208733.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  dnipro: {
    name: 'Дніпро',
    nameEn: 'Dnipro',
    title: '3D друк Дніпро',
    description: 'Професійний 3D друк у Дніпрі. Знайдіть досвідчених виконавців для друку деталей, прототипів та виробів. Якісний 3D printing за доступними цінами.',
    benefits: [
      'Виконавці з багаторічним досвідом',
      'Друк промислових деталей та запчастин',
      'Широкий вибір матеріалів',
      'Безкоштовна консультація'
    ],
    imageUrl: 'https://images.pexels.com/photos/789380/pexels-photo-789380.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  zaporizhzhia: {
    name: 'Запоріжжя',
    nameEn: 'Zaporizhzhia',
    title: '3D друк Запоріжжя',
    description: '3D друк на замовлення у Запоріжжі. Професійні виконавці з 3D-принтерами для бізнесу та приватних проєктів. Якість та швидкість виконання.',
    benefits: [
      'Перевірені майстри з досвідом',
      'Друк складних конструкцій',
      'Конкурентні ціни',
      'Можливість самовивозу'
    ],
    imageUrl: 'https://images.pexels.com/photos/3861969/pexels-photo-3861969.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  vinnytsia: {
    name: 'Вінниця',
    nameEn: 'Vinnytsia',
    title: '3D друк Вінниця',
    description: 'Замовити 3D друк у Вінниці швидко та якісно. Досвідчені виконавці для друку деталей, сувенірів та прототипів.',
    benefits: [
      'SLA та FDM друк',
      'Висока точність та деталізація',
      'Доступні ціни',
      'Швидке виконання'
    ],
    imageUrl: 'https://images.pexels.com/photos/4121187/pexels-photo-4121187.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  poltava: {
    name: 'Полтава',
    nameEn: 'Poltava',
    title: '3D друк Полтава',
    description: '3D друк у Полтаві від професіоналів. Знайдіть виконавця для друку деталей, корпусів та інших виробів.',
    benefits: [
      'Досвідчені майстри',
      'Різні технології друку',
      'Гнучкі ціни',
      'Якісне виконання'
    ],
    imageUrl: 'https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  chernihiv: {
    name: 'Чернігів',
    nameEn: 'Chernihiv',
    title: '3D друк Чернігів',
    description: 'Професійний 3D друк у Чернігові. Замовте друк деталей та виробів від перевірених виконавців.',
    benefits: [
      'Надійні виконавці',
      'Широкий асортимент матеріалів',
      'Доступні ціни',
      'Індивідуальний підхід'
    ],
    imageUrl: 'https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  sumy: {
    name: 'Суми',
    nameEn: 'Sumy',
    title: '3D друк Суми',
    description: '3D друк на замовлення у Сумах. Якісний друк деталей, прототипів та сувенірів.',
    benefits: [
      'Перевірені виконавці',
      'Різні матеріали для друку',
      'Швидке виконання',
      'Розумні ціни'
    ],
    imageUrl: 'https://images.pexels.com/photos/4439901/pexels-photo-4439901.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  zhytomyr: {
    name: 'Житомир',
    nameEn: 'Zhytomyr',
    title: '3D друк Житомир',
    description: 'Замовити 3D друк у Житомирі онлайн. Знайдіть виконавця для якісного друку на 3D-принтері.',
    benefits: [
      'Досвідчені майстри',
      'Якісні матеріали',
      'Доступні ціни',
      'Професійний підхід'
    ],
    imageUrl: 'https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  rivne: {
    name: 'Рівне',
    nameEn: 'Rivne',
    title: '3D друк Рівне',
    description: '3D друк у Рівному від професіоналів. Замовте друк деталей та виробів будь-якої складності.',
    benefits: [
      'Кваліфіковані виконавці',
      'Різні технології друку',
      'Конкурентні ціни',
      'Оперативне виконання'
    ],
    imageUrl: 'https://images.pexels.com/photos/8294606/pexels-photo-8294606.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  'ivano-frankivsk': {
    name: 'Івано-Франківськ',
    nameEn: 'Ivano-Frankivsk',
    title: '3D друк Івано-Франківськ',
    description: 'Професійний 3D друк в Івано-Франківську. Знайдіть виконавця для друку деталей та прототипів.',
    benefits: [
      'Досвідчені майстри',
      'Якісні матеріали для друку',
      'Доступні ціни',
      'Індивідуальний підхід'
    ],
    imageUrl: 'https://images.pexels.com/photos/3913025/pexels-photo-3913025.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  ternopil: {
    name: 'Тернопіль',
    nameEn: 'Ternopil',
    title: '3D друк Тернопіль',
    description: '3D друк у Тернополі від перевірених виконавців. Замовте якісний друк за доступними цінами.',
    benefits: [
      'Надійні виконавці',
      'Широкий вибір матеріалів',
      'Швидке виконання',
      'Прозорі ціни'
    ],
    imageUrl: 'https://images.pexels.com/photos/6419128/pexels-photo-6419128.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  lutsk: {
    name: 'Луцьк',
    nameEn: 'Lutsk',
    title: '3D друк Луцьк',
    description: 'Замовити 3D друк у Луцьку швидко та якісно. Професійні виконавці для ваших проєктів.',
    benefits: [
      'Перевірені майстри',
      'Якісний друк',
      'Доступні ціни',
      'Оперативне виконання'
    ],
    imageUrl: 'https://images.pexels.com/photos/5650023/pexels-photo-5650023.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  cherkasy: {
    name: 'Черкаси',
    nameEn: 'Cherkasy',
    title: '3D друк Черкаси',
    description: '3D друк на замовлення у Черкасах. Знайдіть виконавця для якісного друку деталей та виробів.',
    benefits: [
      'Досвідчені виконавці',
      'Різні матеріали',
      'Конкурентні ціни',
      'Професійний підхід'
    ],
    imageUrl: 'https://images.pexels.com/photos/789380/pexels-photo-789380.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  khmelnytskyi: {
    name: 'Хмельницький',
    nameEn: 'Khmelnytskyi',
    title: '3D друк Хмельницький',
    description: 'Професійний 3D друк у Хмельницькому. Замовте друк від перевірених майстрів.',
    benefits: [
      'Кваліфіковані виконавці',
      'Якісні матеріали',
      'Доступні ціни',
      'Швидке виконання'
    ],
    imageUrl: 'https://images.pexels.com/photos/3861430/pexels-photo-3861430.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  kropyvnytskyi: {
    name: 'Кропивницький',
    nameEn: 'Kropyvnytskyi',
    title: '3D друк Кропивницький',
    description: '3D друк у Кропивницькому від професіоналів. Знайдіть виконавця для ваших проєктів.',
    benefits: [
      'Досвідчені майстри',
      'Широкий вибір матеріалів',
      'Розумні ціни',
      'Якісне виконання'
    ],
    imageUrl: 'https://images.pexels.com/photos/208733/pexels-photo-208733.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  mykolaiv: {
    name: 'Миколаїв',
    nameEn: 'Mykolaiv',
    title: '3D друк Миколаїв',
    description: 'Замовити 3D друк у Миколаєві онлайн. Професійні виконавці для друку деталей та виробів.',
    benefits: [
      'Перевірені виконавці',
      'Різні технології друку',
      'Доступні ціни',
      'Індивідуальний підхід'
    ],
    imageUrl: 'https://images.pexels.com/photos/1476321/pexels-photo-1476321.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  uzhhorod: {
    name: 'Ужгород',
    nameEn: 'Uzhhorod',
    title: '3D друк Ужгород',
    description: '3D друк на замовлення в Ужгороді. Знайдіть виконавця для якісного друку.',
    benefits: [
      'Надійні майстри',
      'Якісні матеріали',
      'Конкурентні ціни',
      'Професійний підхід'
    ],
    imageUrl: 'https://images.pexels.com/photos/3913025/pexels-photo-3913025.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  kherson: {
    name: 'Херсон',
    nameEn: 'Kherson',
    title: '3D друк Херсон',
    description: 'Замовити 3D друк у Херсоні. Якісний друк деталей та виробів від перевірених виконавців.',
    benefits: [
      'Досвідчені виконавці',
      'Різні матеріали для друку',
      'Доступні ціни',
      'Швидке виконання'
    ],
    imageUrl: 'https://images.pexels.com/photos/4439901/pexels-photo-4439901.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  },
  chernivtsi: {
    name: 'Чернівці',
    nameEn: 'Chernivtsi',
    title: '3D друк Чернівці',
    description: 'Професійний 3D друк у Чернівцях. Знайдіть виконавця для друку деталей та прототипів.',
    benefits: [
      'Кваліфіковані майстри',
      'Широкий вибір матеріалів',
      'Розумні ціни',
      'Індивідуальний підхід'
    ],
    imageUrl: 'https://images.pexels.com/photos/3862130/pexels-photo-3862130.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop'
  }
};


export default function CityPage() {
  const { city } = useParams<{ city: string }>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [executors, setExecutors] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  const cityKey = city || 'kyiv';
  const cityData = citiesData[cityKey];

  useEffect(() => {
    if (cityData) {
      loadData();
    }
  }, [cityKey]);

  const loadData = async () => {
    try {
      const [ordersRes, executorsRes] = await Promise.all([
        supabase
          .from('orders')
          .select('*')
          .eq('status', 'open')
          .ilike('city', `%${cityData?.name}%`)
          .order('created_at', { ascending: false })
          .limit(6),
        supabase
          .from('profiles')
          .select('*')
          .ilike('city', `%${cityData?.name}%`)
          .in('user_type', ['executor', 'both'])
          .order('rating', { ascending: false })
          .limit(6),
      ]);

      if (ordersRes.data) setOrders(ordersRes.data);
      if (executorsRes.data) setExecutors(executorsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!cityData) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Місто не знайдено
          </h1>
          <Link to="/" className="text-sky-400 hover:text-sky-300 transition-colors">
            Повернутися на головну
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14]">
      <section
        className="relative min-h-screen flex items-center border-b border-sky-500/10"
        style={{ backgroundImage: `url('${cityData.imageUrl}')`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'scroll' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-[#070b14]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(14,165,233,0.10)_0%,transparent_60%)]" />

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-sky-500/15 border border-sky-500/25 rounded-2xl mb-6 shadow-[0_0_25px_rgba(56,189,248,0.2)]">
            <MapPin className="w-8 h-8 text-sky-400" />
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-5 leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            {cityData.title}
          </h1>

          <p className="text-lg text-slate-400 mb-10 max-w-3xl mx-auto leading-relaxed">
            {cityData.description}
          </p>

          <Link
            to="/create-order"
            className="btn-tech-accent inline-flex items-center gap-3 px-9 py-4 rounded-xl text-base font-bold"
          >
            <Zap className="w-5 h-5" />
            Створити замовлення
          </Link>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-7" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Переваги замовлення 3D друку в {cityData.name}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cityData.benefits.map((benefit, index) => (
              <div key={index} className="flex items-start gap-4 tech-card p-5 rounded-2xl">
                <div className="w-9 h-9 bg-sky-500/10 border border-sky-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-sky-400" />
                </div>
                <p className="text-slate-300 leading-relaxed text-sm pt-1">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 border-t border-sky-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-7" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Виконавці 3D друку в {cityData.name}
          </h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
            </div>
          ) : executors.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="tech-card rounded-2xl overflow-hidden border-dashed border-sky-500/20">
                <div className="p-8 text-center">
                  <div className="w-14 h-14 bg-sky-500/8 border border-sky-500/15 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <UserPlus className="w-6 h-6 text-sky-500/50" />
                  </div>
                  <p className="text-slate-400 font-medium mb-1">Поки що немає виконавців</p>
                  <p className="text-slate-600 text-sm mb-5">У {cityData.name} ще не зареєструвались виконавці 3D друку</p>
                  <Link
                    to="/auth"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 hover:border-sky-500/35 text-sky-400 hover:text-sky-300 text-sm font-semibold transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    Тут може бути ваш профіль
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {executors.map((executor) => (
                <Link key={executor.id} to={`/performer/${executor.id}`} className="tech-card rounded-2xl overflow-hidden group block">
                  <div className="h-0.5 bg-gradient-to-r from-sky-500/40 to-cyan-500/20" />
                  <div className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      {executor.avatar_url ? (
                        <img src={executor.avatar_url} alt={executor.full_name} className="w-14 h-14 rounded-2xl object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-14 h-14 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-[0_0_15px_rgba(56,189,248,0.25)] flex-shrink-0">
                          {executor.full_name.charAt(0)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-white text-base mb-1 group-hover:text-sky-300 transition-colors" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {executor.full_name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg">
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                            <span className="font-bold text-white text-sm">{executor.rating.toFixed(1)}</span>
                          </div>
                          {executor.completed_orders_count > 0 && (
                            <span className="text-xs text-slate-600">{executor.completed_orders_count} замовлень</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {executor.bio && (
                      <p className="text-slate-500 text-sm mb-4 leading-relaxed line-clamp-2">
                        {executor.bio}
                      </p>
                    )}

                    {executor.supported_materials && executor.supported_materials.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {executor.supported_materials.slice(0, 4).map((material) => (
                          <span key={material} className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-lg text-xs font-medium">
                            {material}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-sky-400 group-hover:text-sky-300 text-sm font-semibold transition-colors">
                      <Printer className="w-4 h-4" />
                      Переглянути профіль
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {!loading && orders.length > 0 && (
        <section className="py-14 border-t border-sky-500/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-white mb-7" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              Актуальні замовлення в {cityData.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="tech-card p-5 rounded-2xl block group"
                >
                  <h3 className="text-base font-bold text-white group-hover:text-sky-300 transition-colors mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {order.title}
                  </h3>
                  <p className="text-slate-500 mb-4 line-clamp-2 text-sm">{order.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="w-3.5 h-3.5" />
                      {order.city}
                    </span>
                    <span className="font-bold text-sky-400">{order.budget} грн</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-2">Матеріал: {order.material}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-14 border-t border-sky-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            3D друк в інших містах України
          </h2>
          <p className="text-slate-500 text-sm mb-7">Послуги 3D друку доступні у всіх регіонах України</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(citiesData)
              .filter(([key]) => key !== cityKey)
              .map(([key, data]) => (
                <Link
                  key={key}
                  to={`/city/${key}`}
                  className="flex items-center gap-1.5 bg-slate-800/60 hover:bg-sky-500/10 border border-slate-700/50 hover:border-sky-500/30 text-slate-400 hover:text-sky-300 px-3 py-1.5 rounded-lg text-sm transition-all"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {data.name}
                </Link>
              ))}
          </div>
        </div>
      </section>

      <section className="py-16 border-t border-sky-500/10 bg-gradient-to-b from-transparent to-sky-950/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Package className="w-12 h-12 text-sky-400 mx-auto mb-5" />
          <h2 className="text-3xl font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Готові замовити 3D друк в {cityData.name}?
          </h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Опишіть ваш проєкт та отримайте пропозиції від виконавців вже протягом кількох годин
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/create-order"
              className="btn-tech-primary inline-flex items-center justify-center gap-3 px-9 py-4 rounded-xl text-base font-bold"
            >
              <Zap className="w-5 h-5" />
              Створити замовлення
            </Link>
            <Link
              to="/orders"
              className="btn-tech-outline inline-flex items-center justify-center gap-3 px-9 py-4 rounded-xl text-base font-bold"
            >
              Переглянути замовлення
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
