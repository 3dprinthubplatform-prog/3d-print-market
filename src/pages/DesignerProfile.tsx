import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  ArrowLeft, MapPin, Briefcase, DollarSign, Monitor, Palette,
  MessageCircle, Phone, Send, Image, X, ChevronLeft, ChevronRight,
  CheckCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Profile } from '../types/database';
import { useAuth } from '../context/AuthContext';

export default function DesignerProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [designer, setDesigner] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [startingChat, setStartingChat] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (id) loadDesigner(id);
  }, [id]);

  const loadDesigner = async (designerId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', designerId)
        .eq('user_type', 'designer')
        .maybeSingle();
      if (error) throw error;
      setDesigner(data);
    } catch (err) {
      console.error('Error loading designer profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWriteMessage = async () => {
    if (!user) { navigate('/auth'); return; }
    if (!designer) return;
    setStartingChat(true);
    try {
      const p1 = user.id < designer.id ? user.id : designer.id;
      const p2 = user.id < designer.id ? designer.id : user.id;
      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .eq('participant_1_id', p1)
        .eq('participant_2_id', p2)
        .maybeSingle();
      if (existing) { navigate(`/messages/${existing.id}`); return; }
      const { data: created, error } = await supabase
        .from('conversations')
        .insert({ participant_1_id: p1, participant_2_id: p2 })
        .select('id')
        .single();
      if (error) throw error;
      navigate(`/messages/${created.id}`);
    } catch (err) {
      console.error('Error creating conversation:', err);
    } finally {
      setStartingChat(false);
    }
  };

  const closeLightbox = () => setLightboxIndex(null);
  const prevImage = () => {
    if (lightboxIndex === null || !designer?.portfolio_images) return;
    setLightboxIndex((lightboxIndex - 1 + designer.portfolio_images.length) % designer.portfolio_images.length);
  };
  const nextImage = () => {
    if (lightboxIndex === null || !designer?.portfolio_images) return;
    setLightboxIndex((lightboxIndex + 1) % designer.portfolio_images.length);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-rose-500/30 border-t-rose-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (!designer) {
    return (
      <div className="min-h-screen bg-[#070b14] flex flex-col items-center justify-center gap-4">
        <p className="text-2xl font-bold text-white">Профіль не знайдено</p>
        <Link to="/design" className="text-rose-400 hover:text-rose-300 font-medium transition-colors">
          До списку дизайнерів
        </Link>
      </div>
    );
  }

  const initials = designer.full_name.charAt(0).toUpperCase();
  const specializations = designer.specialization ?? [];
  const tools = designer.software_tools ?? [];
  const portfolio = designer.portfolio_images ?? [];
  const isOwnProfile = user?.id === designer.id;
  const bio = designer.designer_bio || designer.bio;

  return (
    <div className="min-h-screen bg-[#070b14]">
      <div className="relative flex items-end border-b border-rose-500/10 pt-32 pb-0">
        <div className="absolute inset-0 bg-gradient-to-b from-rose-950/20 via-black/60 to-[#070b14]" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl" />
          <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-pink-500/4 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-6 w-full">
          <Link
            to="/design"
            className="inline-flex items-center gap-2 text-slate-300 hover:text-rose-300 text-sm font-medium transition-colors bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/15 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            До дизайнерів
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">

        <div className="tech-card rounded-2xl overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-rose-500 to-pink-400" />
          <div className="p-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="flex-shrink-0">
                {designer.avatar_url ? (
                  <img
                    src={designer.avatar_url}
                    alt={designer.full_name}
                    className="w-24 h-24 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 bg-gradient-to-br from-rose-500 to-pink-400 rounded-2xl flex items-center justify-center text-white text-4xl font-bold shadow-[0_0_25px_rgba(0,0,0,0.4)]">
                    {initials}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {designer.full_name}
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-rose-500/15 text-rose-400 border-rose-500/25">
                    <Palette className="w-3 h-3" />
                    Дизайнер
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 mb-4">
                  {designer.city && (
                    <span className="flex items-center gap-1.5 text-sm text-slate-500">
                      <MapPin className="w-4 h-4 flex-shrink-0" />
                      {designer.city}
                    </span>
                  )}
                  {designer.experience_years != null && designer.experience_years > 0 && (
                    <span className="flex items-center gap-1.5 text-sm text-slate-500">
                      <Briefcase className="w-4 h-4 flex-shrink-0" />
                      {designer.experience_years} {designer.experience_years === 1 ? 'рік' : designer.experience_years < 5 ? 'роки' : 'років'} досвіду
                    </span>
                  )}
                  {designer.designer_price != null && (
                    <span className="flex items-center gap-1.5 text-sm text-rose-400 font-semibold">
                      <DollarSign className="w-4 h-4 flex-shrink-0" />
                      від {designer.designer_price} грн
                    </span>
                  )}
                </div>

                {bio && (
                  <p className="text-slate-400 text-sm leading-relaxed">{bio}</p>
                )}
              </div>

              {!isOwnProfile && (
                <div className="flex-shrink-0 w-full sm:w-auto">
                  <button
                    onClick={handleWriteMessage}
                    disabled={startingChat}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white px-6 py-3.5 rounded-xl font-semibold hover:opacity-90 hover:scale-105 transition-all shadow-[0_0_20px_rgba(244,63,94,0.25)] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
                  >
                    <MessageCircle className="w-5 h-5" />
                    {startingChat ? 'Відкриття...' : 'Написати повідомлення'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6 lg:order-1 order-2">

            {bio && (
              <div className="tech-card rounded-2xl p-7">
                <h2 className="text-lg font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Про дизайнера</h2>
                <p className="text-slate-400 leading-relaxed text-sm">{bio}</p>
              </div>
            )}

            {specializations.length > 0 && (
              <div className="tech-card rounded-2xl p-7">
                <h2 className="text-lg font-bold text-white mb-5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Спеціалізація</h2>
                <div className="flex flex-wrap gap-2">
                  {specializations.map((s) => (
                    <span key={s} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium">
                      <CheckCircle className="w-3.5 h-3.5" />
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {tools.length > 0 && (
              <div className="tech-card rounded-2xl p-7">
                <h2 className="text-lg font-bold text-white mb-5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Програмне забезпечення</h2>
                <div className="flex flex-wrap gap-2">
                  {tools.map((t) => (
                    <span key={t} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 text-sm font-medium">
                      <Monitor className="w-3.5 h-3.5" />
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {portfolio.length > 0 && (
              <div className="tech-card rounded-2xl p-7">
                <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  <Image className="w-5 h-5 text-rose-400" />
                  Портфоліо
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {portfolio.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setLightboxIndex(i)}
                      className="group relative aspect-square rounded-xl overflow-hidden border border-rose-500/10 hover:border-rose-500/30 transition-all"
                    >
                      <img
                        src={url}
                        alt={`Портфоліо ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                        <Image className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(designer.phone || designer.telegram) && (
              <div className="tech-card rounded-2xl p-7">
                <h2 className="text-lg font-bold text-white mb-5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Контакти</h2>
                <div className="space-y-3">
                  {designer.phone && (
                    <a
                      href={`tel:${designer.phone}`}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-rose-500/10 hover:border-rose-500/25 transition-colors group"
                    >
                      <div className="w-9 h-9 bg-rose-500/10 rounded-xl flex items-center justify-center flex-shrink-0 border border-rose-500/15">
                        <Phone className="w-4 h-4 text-rose-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-600 mb-0.5">Телефон</div>
                        <div className="text-sm font-semibold text-white group-hover:text-rose-300 transition-colors">{designer.phone}</div>
                      </div>
                    </a>
                  )}
                  {designer.telegram && (
                    <a
                      href={`https://t.me/${designer.telegram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-rose-500/10 hover:border-rose-500/25 transition-colors group"
                    >
                      <div className="w-9 h-9 bg-rose-500/10 rounded-xl flex items-center justify-center flex-shrink-0 border border-rose-500/15">
                        <Send className="w-4 h-4 text-rose-400" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-600 mb-0.5">Telegram</div>
                        <div className="text-sm font-semibold text-white group-hover:text-rose-300 transition-colors">{designer.telegram}</div>
                      </div>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="lg:order-2 order-1 lg:sticky lg:top-24 space-y-5 self-start">
            <div className="tech-card rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-4" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Інформація</h3>
              <div className="space-y-0 mb-6 divide-y divide-rose-500/8">
                {[
                  ...(designer.city ? [{ label: 'Місто', val: designer.city, icon: <MapPin className="w-4 h-4 text-slate-500" /> }] : []),
                  ...(designer.experience_years != null && designer.experience_years > 0
                    ? [{ label: 'Досвід', val: `${designer.experience_years} ${designer.experience_years === 1 ? 'рік' : designer.experience_years < 5 ? 'роки' : 'років'}`, icon: <Briefcase className="w-4 h-4 text-slate-500" /> }]
                    : []),
                  ...(designer.designer_price != null
                    ? [{ label: 'Ціна від', val: `${designer.designer_price} грн`, icon: <DollarSign className="w-4 h-4 text-rose-400" /> }]
                    : []),
                  ...(specializations.length > 0
                    ? [{ label: 'Спеціалізацій', val: String(specializations.length), icon: <Palette className="w-4 h-4 text-rose-400" /> }]
                    : []),
                  ...(tools.length > 0
                    ? [{ label: 'Інструментів', val: String(tools.length), icon: <Monitor className="w-4 h-4 text-sky-400" /> }]
                    : []),
                  ...(portfolio.length > 0
                    ? [{ label: 'Робіт у портфоліо', val: String(portfolio.length), icon: <Image className="w-4 h-4 text-slate-500" /> }]
                    : []),
                ].map(({ label, val, icon }) => (
                  <div key={label} className="flex items-center justify-between text-sm py-2.5">
                    <span className="text-slate-500 flex items-center gap-1.5">{icon}{label}</span>
                    <span className="font-semibold text-white text-right">{val}</span>
                  </div>
                ))}
              </div>

              {!isOwnProfile && (
                <button
                  onClick={handleWriteMessage}
                  disabled={startingChat}
                  className="w-full bg-gradient-to-r from-rose-500 to-pink-500 text-white py-3.5 rounded-xl font-semibold hover:opacity-90 transition-all shadow-[0_0_20px_rgba(244,63,94,0.2)] flex items-center justify-center gap-2 hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
                >
                  <MessageCircle className="w-5 h-5" />
                  {startingChat ? 'Відкриття...' : 'Написати повідомлення'}
                </button>
              )}

              {isOwnProfile && (
                <Link
                  to="/profile"
                  className="w-full bg-gradient-to-r from-rose-500 to-pink-500 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 text-sm hover:opacity-90 hover:scale-105 transition-all"
                >
                  Редагувати профіль
                </Link>
              )}
            </div>

            <div className="tech-card rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                <Palette className="w-4 h-4 text-rose-400" />
                Інші дизайнери
              </h3>
              <Link to="/design" className="text-rose-400 hover:text-rose-300 text-sm font-medium transition-colors">
                Переглянути всіх →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {lightboxIndex !== null && portfolio.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {portfolio.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prevImage(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); nextImage(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <img
            src={portfolio[lightboxIndex]}
            alt={`Портфоліо ${lightboxIndex + 1}`}
            className="max-w-full max-h-[85vh] object-contain rounded-xl"
            onClick={(e) => e.stopPropagation()}
          />

          {portfolio.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-slate-400 text-sm bg-black/50 px-3 py-1 rounded-full">
              {lightboxIndex + 1} / {portfolio.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
