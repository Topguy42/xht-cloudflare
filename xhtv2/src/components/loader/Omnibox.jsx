import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Menu,
  SquareArrowOutUpRight,
  Info,
  Search,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Maximize,
} from 'lucide-react';
import clsx from 'clsx';
import { useState, useEffect, useMemo } from 'react';
import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { process, openEmbed } from '/src/utils/hooks/loader/utils';
import { useOptions } from '/src/utils/optionsContext';

const Action = ({ Icon, size = 15, action = () => alert('nothing here yet'), disabled = false, title }) => {
  const { options } = useOptions();
  return (
    <button
      title={title}
      className={clsx(
        'flex justify-center items-center',
        'h-7 w-8 rounded-md duration-150',
        disabled ? 'cursor-not-allowed opacity-70' : 'active:scale-90',
        options.type != 'light' ? 'hover:bg-[#fff3]' : 'hover:bg-[#97979773]',
      )}
      onClick={(e) => {
        if (!disabled) {
          action(e);
        }
      }}
    >
      <Icon size={size} />
    </button>
  );
};

const Omnibox = ({ inputRef, condensed = false, onToggleCondensed }) => {
  const [Icon, setIcon] = useState(Info);
  const activeTab = loaderStore((state) => state.tabs.find((tab) => tab.active));
  const { updateUrl, openWebTab, refreshTab, goBack, goForward, toggleMenu, setTabLabel, requestWeb } =
    loaderStore();
  const webRequest = loaderStore((state) => state.webRequest);
  const { options } = useOptions();
  const { iframeUrls } = loaderStore();
  const frameRefs = loaderStore((state) => state.frameRefs);

  const isProcied = (url) => url?.includes('portal/k12/') || url?.includes('ham/');
  const isNewTab = (url) => !url || url === 'tabs://new' || url.endsWith('/new');

  const updateIcon = (url) => {
    if (isNewTab(url)) {
      setIcon(Info);
    } else if (isProcied(url)) {
      const decoded = process(url, true, options.prType || 'auto', options.engine || undefined);
      setIcon(decoded.startsWith('https://') ? Lock : Info);
    } else {
      setIcon(Info);
    }
  };

  const getDisplayUrl = (url) => {
    if (isNewTab(url)) return '';
    if (isProcied(url)) {
      const decoded = process(url, true, options.prType || 'auto', options.engine || undefined);
      return decoded.startsWith('https://') ? decoded.slice(8) : decoded;
    }
    return url;
  };

  const [input, setInput] = useState(getDisplayUrl(activeTab?.url));
  const labelText = activeTab?.label ? `hxt://${activeTab.label}` : null;

  useEffect(() => {
    const url = iframeUrls[activeTab?.id];
    if (activeTab?.route) {
      setInput(activeTab.url);
    } else if (activeTab?.url === 'tabs://new') {
      setInput('');
    } else if (url && url !== 'about:blank') {
      if (!labelText) setInput(getDisplayUrl(url));
      updateIcon(url);
    }
  }, [iframeUrls, activeTab?.id]);

  useEffect(() => {
    if (labelText) setInput(labelText);
  }, [labelText]);

  useEffect(() => {
    if (!webRequest) return;
    const processedUrl = process(webRequest.url, false, options.prType || 'auto', options.engine || undefined);
    if (processedUrl) {
      if (activeTab?.url === 'tabs://new') {
        updateUrl(activeTab.id, processedUrl);
        setTabLabel(activeTab.id, webRequest.label);
      } else {
        openWebTab({ title: webRequest.title, url: processedUrl, label: webRequest.label });
      }
    }
    requestWeb(null);
  }, [webRequest]);

  useEffect(() => {
    if (activeTab) {
      updateIcon(activeTab.url);
    }
  }, [activeTab]);

  return (
    <div className={clsx('flex flex-col gap-2 p-2.5', condensed && 'items-center')}>
      <div className={clsx('flex items-center gap-0.5', condensed && 'flex-col')}>
        <Action
          Icon={ArrowLeft}
          size="16"
          title="Back"
          action={() =>
            activeTab &&
            goBack(activeTab.id, () => {
              setInput('');
            })
          }
        />
        <Action Icon={ArrowRight} size="16" title="Forward" action={() => activeTab && goForward(activeTab.id)} />
        <Action Icon={RotateCw} size="15" title="Reload" action={() => activeTab && refreshTab(activeTab.id)} />
        <div className={clsx('flex items-center gap-0.5', condensed ? 'flex-col' : 'ml-auto')}>
          <Action
            Icon={Maximize}
            size="15"
            title="Fullscreen"
            disabled={!activeTab || isNewTab(activeTab.url) || !!activeTab.route}
            action={() => frameRefs?.current?.[activeTab.id]?.requestFullscreen()}
          />
          <Action
            Icon={SquareArrowOutUpRight}
            size="15"
            title="Open in new window"
            action={() => openEmbed(activeTab?.url)}
            disabled={activeTab?.url == 'tabs://new'}
          />
          <Action
            Icon={Menu}
            size="16"
            title="Menu"
            action={(e) => {
              e?.stopPropagation();
              toggleMenu();
            }}
          />
          <Action
            Icon={condensed ? PanelLeftOpen : PanelLeftClose}
            size="15"
            title={condensed ? 'Expand sidebar' : 'Condense sidebar'}
            action={onToggleCondensed}
          />
        </div>
      </div>
      {!condensed && (
        <div
          className="h-9 w-full rounded-lg border flex items-center px-2.5 focus-within:border-white/30 duration-150"
          style={{
            backgroundColor: options.omninputColor || '#ffffff0d',
            borderColor: options.type == 'light' ? '#a1a1a173' : '#ffffff1a',
          }}
        >
          <Icon size="14" className="shrink-0 opacity-60" />
          <input
            className="h-full w-full outline-0 text-[0.8rem] ml-2 bg-transparent"
            placeholder="Search or enter address"
            onSelect={() => setIcon(Search)}
            onBlur={() => updateIcon(iframeUrls[activeTab?.id])}
            value={input}
            ref={inputRef}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && activeTab && input.length !== 0) {
                const processedUrl =
                  input === labelText ? null : process(input, false, options.prType || 'auto', options.engine || undefined);
                if (processedUrl) {
                  updateUrl(activeTab.id, processedUrl);
                }
                inputRef.current.blur();
              }
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Omnibox;
