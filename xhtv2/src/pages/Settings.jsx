import clsx from 'clsx';
import { useState, useMemo, useCallback, useEffect } from 'react';
import Nav from '../layouts/Nav';
import theme from '../styles/theming.module.css';
import { Search, HatGlasses, Palette, Globe, Wrench } from 'lucide-react';
import { useOptions } from '/src/utils/optionsContext';
import RenderSetting from '../components/Settings';

let asyncConfs = [];
const baseConfigs = [
  {
    name: 'Privacy',
    icon: HatGlasses,
    keywords: ['title', 'cloak', 'cloaking', 'tab cloak'],
    key: 'privacyConfig',
  },
  {
    name: 'Customize',
    icon: Palette,
    keywords: [
      'theme',
      'color',
      'appearance',
      'ui',
      'interface',
      'games',
      'pages',
      'apps',
      'scale',
      'nav',
      'navigation bar',
      'nav bar',
      'navbar',
      'size',
      'donate',
      'donation',
      'tabs bar',
      'tab bar',
    ],
    key: 'customizeConfig',
  },
  {
    name: 'Browsing',
    icon: Globe,
    keywords: ['tabs', 'tab', 'type', 'search engine',],
    key: 'browsingConfig',
  },
  {
    name: 'Advanced',
    icon: Wrench,
    keywords: [
      'wisp',
      'type',
      'bare',
      'leave confirm',
      'debug',
      'reset instance',
      'experimental',
      'inspect',
      'clear cache',
    ],
    key: 'advancedConfig',
  },
];

const Settings = () => {
  const { options, updateOption } = useOptions();
  const [q, setQ] = useState('');
  const [content, setContent] = useState('Privacy');

  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let m = true;
    import('/src/data/settings.js').then((mod) => {
      if (!m) return;
      asyncConfs = baseConfigs.map((c) => ({ ...c, fn: mod[c.key] }));
      setLoaded(true);
    });
    return () => {
      m = false;
    };
  }, []);

  const settings = useMemo(
    () =>
      loaded
        ? asyncConfs.map(({ fn, ...c }) => ({
            ...c,
            items: Object.values(fn({ options, updateOption })).map(({ name, desc }) => ({
              name,
              desc,
            })),
          }))
        : [],
    [options, updateOption, loaded],
  );

  const fq = q.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      !fq
        ? settings
        : settings.filter(
            ({ name, keywords, items }) =>
              name.toLowerCase().includes(fq) ||
              keywords.some((kw) => kw.toLowerCase().includes(fq)) ||
              items.some((i) => i.name.toLowerCase().includes(fq)),
          ),
    [settings, fq],
  );

  const matchCount = useMemo(
    () =>
      settings.reduce(
        (c, s) => c + s.items.filter((i) => i.name.toLowerCase().includes(fq)).length,
        0,
      ),
    [settings, fq],
  );

  const showKeywordTip =
    !!fq &&
    filtered.length > 0 &&
    !filtered.some((s) => s.name.toLowerCase().includes(fq)) &&
    filtered.some((s) => s.keywords.some((kw) => kw.toLowerCase().includes(fq)));

  return (
    <div className="flex flex-col h-screen">
      <div className="shrink-0">
        <Nav showLinks={false} />
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div
          className={clsx(
            theme['settings-panelColor'],
            theme[`theme-${options.theme || 'hxt'}`],
            'w-60 shrink-0 overflow-y-auto p-3 pt-4',
          )}
        >
          <div
            className="flex items-center h-9 rounded-lg border border-white/10 px-2.5"
            style={{ backgroundColor: options.settingsSearchBar || '#141414' }}
          >
            <Search className="w-3.5 h-3.5 mr-2 shrink-0 opacity-60" />
            <input
              type="text"
              placeholder="Filter settings"
              className="bg-transparent outline-hidden w-full text-[0.8rem]"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          {showKeywordTip && (
            <div className="mt-2 text-xs text-gray-400 text-center px-2">
              May contain what you're looking for
            </div>
          )}
          {fq && matchCount > 1 && (
            <div className="mt-2 text-xs text-gray-400 text-center px-2">
              Found {matchCount} matching settings
            </div>
          )}

          <div className="flex flex-col gap-1 mt-4">
            {filtered.map(({ name, icon: Icon, items }) => {
              const matched = fq ? items.filter((i) => i.name.toLowerCase().includes(fq)) : [];
              return (
                <div
                  key={name}
                  className={clsx(
                    'group w-full flex flex-col rounded-lg duration-150 cursor-pointer px-3 py-2 active:scale-[0.98]',
                    content !== name && 'hover:bg-white/5',
                  )}
                  style={{
                    backgroundColor:
                      content === name
                        ? options.settingsPanelItemBackgroundColor || '#171717'
                        : undefined,
                  }}
                  onClick={() => setContent((prev) => (prev === name ? '' : name))}
                >
                  <div className="flex items-center gap-2.5 h-6 text-[0.8rem]">
                    <Icon size={14} className="shrink-0 opacity-70 group-hover:opacity-100 duration-150" />
                    <p>{name}</p>
                  </div>
                  {matched.length > 0 && (
                    <p className="ml-6 text-xs text-gray-400 truncate">
                      {matched.map((i) => i.name).join(', ')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {loaded ? (
          <RenderSetting setting={content} />
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm">Loading...</div>
        )}
      </div>
    </div>
  );
};

export default Settings;
