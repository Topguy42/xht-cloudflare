import clsx from 'clsx';
import { useState, useEffect, useRef, useCallback, useMemo, memo, startTransition } from 'react';
import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { LucideSearch } from 'lucide-react';
import { useOptions } from '../utils/optionsContext';
import theme from '../styles/theming.module.css';

const SearchContainer = memo(function SearchContainer({ cls, nav = true, navigating }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const debounceRef = useRef(null);
  const latestQuery = useRef('');
  const { options } = useOptions();

  const fetchResults = useCallback(async (searchQuery) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    latestQuery.current = searchQuery;
    try {
      const response = await fetch('/return?q=' + encodeURIComponent(searchQuery));
      if (!response.ok) return setResults([]);

      const data = await response.json();
      if (latestQuery.current !== searchQuery) return;
      const list = Array.isArray(data) ? data.filter((i) => i.phrase).slice(0, 4) : [];
      startTransition(() => setResults(list));
    } catch {
      if (latestQuery.current === searchQuery) setResults([]);
    }
  }, []);

  const go = (strin) => {
    if (nav) {
      loaderStore.getState().requestWeb({ url: strin });
    } else {
      const processedUrl = navigating.process(strin);
      if (processedUrl) {
        navigating.go(navigating.id, processedUrl);
      }
    }
  }

  const handleInputChange = useCallback(
    (e) => {
      const newQuery = e.target.value;
      setQuery(newQuery);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (!newQuery.trim()) {
        latestQuery.current = '';
        setResults([]);
        return;
      }

      debounceRef.current = setTimeout(() => fetchResults(newQuery), 300);
    },
    [fetchResults],
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key !== 'Enter') return;
      const trimmed = query.trim();
      if (!trimmed) return;
      go(trimmed);
    },
    [query, go],
  );

  const handleResultClick = useCallback(
    (phrase) => {
      go(phrase);
    },
    [go],
  );

  useEffect(() => {
    return () => debounceRef.current && clearTimeout(debounceRef.current);
  }, []);

  const placeholder = useMemo(
    () => `Search ${options.engineName || 'DuckDuckGo'} or type URL`,
    [options.engineName],
  );

  const inputRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={clsx('relative w-full max-w-[36rem] z-30', cls)}>
      <div
        id="search-div"
        className={clsx(
          'flex items-center gap-3 px-4 w-full h-[3.25rem] rounded-2xl',
          'focus-within:border-white/40 focus-within:shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_0_36px_rgba(255,255,255,0.12)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] duration-200',
          theme[`searchBarColor`],
          theme[`theme-${options.theme || 'hxt'}`],
        )}
      >
        <LucideSearch className="w-[1.05rem] h-[1.05rem] shrink-0 opacity-60" />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          className="flex-1 bg-transparent outline-hidden text-[15px] leading-5 placeholder:font-medium"
          autoComplete="off"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        <kbd className="shrink-0 w-5 h-5 grid place-items-center rounded-md border border-white/15 text-[0.65rem] opacity-60">
          /
        </kbd>
      </div>

      {results.length > 0 && (
        <div
          className={clsx(
            'absolute left-0 right-0 top-full mt-2 p-1.5 text-[14px] rounded-2xl shadow-2xl space-y-0.5',
            theme[`searchResultStyle`],
            theme[`theme-${options.theme || 'hxt'}`],
          )}
          style={{ borderTopWidth: 1 }}
        >
          {results.map((result) => (
            <div
              key={result.phrase}
              className="rounded-xl w-full h-10 hover:bg-white/8 cursor-pointer duration-100 ease-in px-3 flex items-center gap-3"
              onClick={() => handleResultClick(result.phrase)}
            >
              <LucideSearch className="w-4 h-4 shrink-0 opacity-50" />
              <span className="text-[14px] truncate">{result.phrase}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

export default SearchContainer;
