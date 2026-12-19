import clsx from 'clsx';
import { memo } from 'react';
import { useOptions } from '/src/utils/optionsContext';

const Logo = memo(({ options, action, size = 64 }) => {
  const { options: op } = useOptions();
  return (
    <span
      id="btn-logo"
      onClick={action}
      draggable="false"
      role={action ? 'link' : undefined}
      className={clsx(
        'inline-block select-none font-bold leading-none',
        op.type === 'light' ? 'text-black' : 'text-white',
        action && 'cursor-pointer opacity-90 hover:opacity-100 duration-150',
        options,
      )}
      style={{ fontSize: size, letterSpacing: '-0.06em' }}
    >
      hxt
    </span>
  );
});

Logo.displayName = 'Logo';
export default Logo;
