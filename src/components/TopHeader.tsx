import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { Logo } from './Logo';

export function TopHeader() {
  const navigate = useNavigate();
  const { session } = useStore();
  const user = session?.user;
  const initial = (user?.first_name || 'S').slice(0, 1).toUpperCase();

  return (
    <header className="bg-ink text-white">
      <div className="flex items-center justify-between px-4 pb-8 pt-4">
        <Logo />
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2.5 transition active:opacity-70"
          aria-label="Открыть профиль"
        >
          <span className="max-w-[120px] truncate text-[12px] font-medium text-white/70">
            {user?.first_name ? `Привет, ${user.first_name}` : 'Привет'}
          </span>
          {user?.photo_url ? (
            <img src={user.photo_url} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-clay" />
          ) : (
            <span className="grid h-9 w-9 place-items-center rounded-full bg-clay text-[14px] font-extrabold text-ink ring-2 ring-white/15">
              {initial}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
