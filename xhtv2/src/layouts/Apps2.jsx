import Nav from '../layouts/Nav';
import { useState, useMemo, useEffect, useCallback, memo, useRef } from 'react';
import { Search, LayoutGrid, Play, Star } from 'lucide-react';
import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { useOptions } from '/src/utils/optionsContext';
import Pagination from '../components/Pagination';
import styles from '../styles/apps.module.css';
import theme from '../styles/theming.module.css';
import clsx from 'clsx';

const FAV_KEY = 'hxt-favorites';
const SORT_KEY = 'hxt-games-sort';

const sortGames = (list, mode) => {
  if (mode === 'default') return list;
  const dir = mode === 'za' ? -1 : 1;
  return [...list].sort((a, b) => dir * a.appName.localeCompare(b.appName, undefined, { sensitivity: 'base' }));
};

const AppCard = memo(({ app, onClick, fallbackMap, onImgError, itemTheme, itemStyles, isFav, onToggleFav }) => {
  const [loaded, setLoaded] = useState(false);
  
  return (
    <div
      key={app.appName}
      className={clsx(
        'flex-shrink-0 relative',
        itemStyles.app,
        itemTheme.appItemColor,
        itemTheme[`theme-${itemTheme.current || 'hxt'}`],
        app.disabled ? 'disabled cursor-not-allowed' : 'cursor-pointer',
      )}
      onClick={!app.disabled ? () => onClick(app) : undefined}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFav(app.appName);
        }}
        aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
        className="absolute top-2 right-2 z-10 p-1.5 rounded-lg bg-[#ffffff15] hover:bg-[#ffffff25] transition-colors cursor-pointer"
      >
        <Star size={14} className={isFav ? 'fill-current' : undefined} />
      </button>
      <div className="w-20 h-20 rounded-[12px] mb-4 overflow-hidden relative">
        {!loaded && !fallbackMap[app.appName] && (
          <div className="absolute inset-0 bg-gray-700 animate-pulse" />
        )}
        {fallbackMap[app.appName] ? (
          <LayoutGrid className="w-full h-full" />
        ) : (
          <img
            src={app.icon}
            draggable="false"
            loading="lazy"
            className="w-full h-full object-cover"
            onLoad={() => setLoaded(true)}
            onError={() => onImgError(app.appName)}
          />
        )}
      </div>
      <p className="text-m font-semibold mb-3 flex-grow line-clamp-2">{app.appName.split('').join('\u200B')}</p>
      <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ffffff15] hover:bg-[#ffffff25] transition-colors text-sm font-medium mt-auto self-start">
        <Play size={16} fill="currentColor" />
        Play
      </button>
    </div>
  );
});

const CategoryRow = memo(({ category, games, limit, onClick, fallback, onImgError, theme, styles, onPlayRandom, favSet, onToggleFav }) => {
  const [count, setCount] = useState(limit);
  const sentinel = useRef(null);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setCount((c) => Math.min(c + limit, games.length));
      },
      { rootMargin: '600px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [limit, games.length, count]);

  return (
    <div className="mb-3 max-w-7xl mx-auto px-9">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-lg font-semibold tracking-tight">{category}</h2>
        {onPlayRandom && (
          <button
            onClick={onPlayRandom}
            className="cursor-pointer text-xs px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 active:scale-[0.97] transition-colors whitespace-nowrap"
          >
            Play random
          </button>
        )}
      </div>
      <div className="flex flex-wrap justify-center pb-2">
        {games.slice(0, count).map((game) => (
          <AppCard
            key={game.appName}
            app={game}
            onClick={onClick}
            fallbackMap={fallback}
            onImgError={onImgError}
            itemTheme={theme}
            itemStyles={styles}
            isFav={favSet.has(game.appName)}
            onToggleFav={onToggleFav}
          />
        ))}
      </div>
      {count < games.length && <div ref={sentinel} className="h-px" />}
    </div>
  );
});

const Games = memo(() => {
  const { options } = useOptions();

  const [data, setData] = useState({});
  useEffect(() => {
    let a = true;
    import('../data/apps.json').then((m) => a && setData(m.default?.games || {}));
    return () => {
      a = false;
    };
  }, []);

  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [fallback, setFallback] = useState({});
  const [dlCount, setDlCount] = useState(0);
  const [showDl, setShowDl] = useState(false);
  const [dlGames, setDlGames] = useState([]);
  const [showFav, setShowFav] = useState(false);
  const [favs, setFavs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    } catch {
      return [];
    }
  });
  const favSet = useMemo(() => new Set(favs), [favs]);
  const [sort, setSort] = useState(() => {
    try {
      const saved = localStorage.getItem(SORT_KEY);
      return ['az', 'za'].includes(saved) ? saved : 'default';
    } catch {
      return 'default';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SORT_KEY, sort);
    } catch {}
  }, [sort]);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favs));
    } catch {}
  }, [favs]);

  const toggleFav = useCallback((name) => {
    setFavs((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  }, []);

  useEffect(() => {
    import('../utils/localGmLoader').then(async (m) => {
      const loader = new m.default();
      await loader.cleanupOld();
      const gms = await loader.getAllGms();
      setDlCount(gms.length);
      setDlGames(gms);
    }).catch(() => {});
  }, []);

  const perPage = options.itemsPerPage || 20;

  const all = useMemo(() => {
    const games = [];
    Object.values(data).forEach((cats) => {
      games.push(...cats);
    });
    return sortGames(games, sort);
  }, [data, sort]);

  const sortedData = useMemo(
    () => Object.fromEntries(Object.entries(data).map(([cat, games]) => [cat, sortGames(games, sort)])),
    [data, sort],
  );

  const filtered = useMemo(() => {
    let toFilter = all;
    
    if (showDl) {
      const dlNames = new Set(dlGames.map(g => g.name));
      toFilter = all.filter(game => {
        const firstUrl = Array.isArray(game.url) ? game.url[0] : game.url;
        const gmName = firstUrl?.split('/').pop()?.replace('.zip', '');
        return gmName && dlNames.has(gmName);
      });
    }
    
    if (showFav) {
      toFilter = all.filter((game) => favSet.has(game.appName));
    }

    if (q) {
      const fq = q.toLowerCase().trim().replace(/\s/g, '');
      toFilter = toFilter.filter((game) => {
        const gameName = game.appName.toLowerCase().replace(/\s/g, '');
        return gameName.includes(fq);
      });
    }
    
    const total = Math.ceil(toFilter.length / perPage);
    const paged = toFilter.slice((page - 1) * perPage, page * perPage);
    return { filteredGames: toFilter, paged, totalPages: total };
  }, [all, showDl, showFav, favSet, dlGames, q, page, perPage]);

  const favCount = useMemo(() => all.filter((game) => favSet.has(game.appName)).length, [all, favSet]);

  useEffect(() => {
    if (page > filtered.totalPages && filtered.totalPages > 0) setPage(1);
  }, [page, filtered.totalPages]);

  const navApp = useCallback(
    (app) => {
      if (!app) return;
      if (app.local) {
        loaderStore.getState().openPageTab({ title: app.appName, url: `hxt://${app.appName}`, route: 'player', payload: app });
      } else {
        loaderStore.getState().requestWeb({ url: app.url, title: app.appName, label: app.appName });
      }
    },
    [],
  );

  const playRandom = useCallback(() => {
    navApp(all[Math.floor(Math.random() * all.length)]);
  }, [all, navApp]);

  const handleSearch = useCallback((e) => {
    setQ(e.target.value);
    setPage(1);
  }, []);

  const handleBack = useCallback(() => {
    setShowDl(false);
    setShowFav(false);
    setQ('');
    setPage(1);
  }, []);

  const handleViewDl = useCallback(() => {
    setShowDl(true);
    setQ('');
    setPage(1);
  }, []);

  const handleViewFav = useCallback(() => {
    setShowFav(true);
    setShowDl(false);
    setQ('');
    setPage(1);
  }, []);

  const handleImgError = useCallback(
    (name) => setFallback((prev) => ({ ...prev, [name]: true })),
    [],
  );

  const searchCls = useMemo(
    () => clsx(theme.appsSearchColor, theme[`theme-${options.theme || 'hxt'}`]),
    [options.theme],
  );

  const placeholder = useMemo(() => `Search ${all.length} games`, [all.length]);

  return (
    <div className={`${styles.appContainer} w-full mx-auto`}>
      <div className="w-full px-4 py-4 flex justify-center mt-3 relative">
        {(showDl || showFav) && (
          <button
            onClick={handleBack}
            className="absolute cursor-pointer left-10 text-sm hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            ← Back to all
          </button>
        )}
        <div
          className={clsx(
            'relative flex items-center gap-2.5 rounded-lg px-3 w-full max-w-[600px] h-10',
            searchCls,
          )}
        >
          <Search className="w-4 h-4 shrink-0" />
          <input
            type="text"
            placeholder={placeholder}
            value={q}
            onChange={handleSearch}
            className="flex-1 bg-transparent outline-none text-sm"
          />
        </div>
      </div>

      {showDl && (
        <div className="text-center text-xs opacity-60 pb-2">
          Local games not played for 3+ days are automatically removed
        </div>
      )}

      <div className="w-full max-w-7xl mx-auto px-9 flex justify-end items-center gap-2 pb-1">
          {!showDl && !showFav && dlCount > 0 && (
            <button
              onClick={handleViewDl}
              className="cursor-pointer text-xs px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 active:scale-[0.97] transition-colors whitespace-nowrap"
            >
              View Downloaded Games ({dlCount})
            </button>
          )}
          {!showDl && !showFav && favCount > 0 && (
            <button
              onClick={handleViewFav}
              className="cursor-pointer text-xs px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 active:scale-[0.97] transition-colors whitespace-nowrap"
            >
              View Favorites ({favCount})
            </button>
          )}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort games"
            className="cursor-pointer text-xs px-3 py-1.5 rounded-lg border border-white/10 bg-transparent outline-none [&>option]:bg-[#111]"
          >
            <option value="default">Default order</option>
            <option value="az">Name A–Z</option>
            <option value="za">Name Z–A</option>
          </select>
        </div>

      {q || showDl || showFav ? (
        <>
          <div className="flex flex-wrap justify-center pb-2">
            {filtered.paged.map((game) => (
              <AppCard
                key={game.appName}
                app={game}
                onClick={navApp}
                fallbackMap={fallback}
                onImgError={handleImgError}
                itemTheme={{ ...theme, current: options.theme || 'hxt' }}
                itemStyles={styles}
                isFav={favSet.has(game.appName)}
                onToggleFav={toggleFav}
              />
            ))}
          </div>

          {showFav && !q && filtered.filteredGames.length === 0 && (
            <div className="text-center text-xs opacity-60 pb-7">
              No favorite games yet. Click the star on a game to save it here.
            </div>
          )}

          {filtered.filteredGames.length > perPage && (
            <div className="flex flex-col items-center pb-7">
              <Pagination
                count={filtered.totalPages}
                page={page}
                onChange={(_, v) => setPage(v)}
                options={options}
              />
            </div>
          )}
        </>
      ) : (
        <div className="space-y-2">
          {Object.entries(sortedData).map(([cat, games]) => (
            <CategoryRow
              key={cat}
              category={cat}
              games={games}
              limit={perPage}
              onClick={navApp}
              fallback={fallback}
              onImgError={handleImgError}
              theme={{ ...theme, current: options.theme || 'hxt' }}
              styles={styles}
              onPlayRandom={cat === 'All Games' ? playRandom : undefined}
              favSet={favSet}
              onToggleFav={toggleFav}
            />
          ))}
        </div>
      )}
    </div>
  );
});

Games.displayName = 'Games';

const GamesLayout = () => {
  const { options } = useOptions();
  const scrollCls = clsx(
    'scrollbar scrollbar-thin scrollbar-track-transparent',
    !options?.type || options.type === 'dark'
      ? 'scrollbar-thumb-gray-600'
      : 'scrollbar-thumb-gray-500',
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Nav showLinks={false} />
      <div className={clsx('flex-1 overflow-y-auto', scrollCls)}>
        <Games />
      </div>
    </div>
  );
};

export default GamesLayout;
