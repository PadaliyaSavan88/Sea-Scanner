'use client';

import { useState } from 'react';

/**
 * Maps known carrier name fragments (lowercased) → logo file in /public/logos/.
 * Keys are substrings — the first matching key wins.
 * Order matters: put more-specific patterns before general ones.
 */
const LOGO_MAP = [
  // Major global carriers
  { match: 'maersk',        file: 'maersk.svg'      },
  { match: 'msc',           file: 'msc.svg'         },
  { match: 'cma cgm',       file: 'cma-cgm.svg'     },
  { match: 'cmacgm',        file: 'cma-cgm.svg'     },
  { match: 'hapag',         file: 'hapag-lloyd.svg'  },
  { match: 'evergreen',     file: 'evergreen.svg'   },
  { match: 'cosco',         file: 'cosco.svg'       },
  { match: 'ocean network', file: 'one.svg'         },
  { match: ' one ',         file: 'one.svg'         },   // "ONE" as standalone word
  { match: 'zim',           file: 'zim.svg'         },
  { match: 'hmm',           file: 'hmm.svg'         },
  { match: 'hyundai merch', file: 'hmm.svg'         },
  { match: 'yang ming',     file: 'yang-ming.svg'   },
  { match: 'yang-ming',     file: 'yang-ming.svg'   },
  // Regional / live SeaRates carriers
  { match: 'anl',           file: 'anl.svg'         },
  { match: 'asyad',         file: 'asyad.svg'       },
  { match: 'emirates',      file: 'emirates.svg'    },
  { match: 'cu lines',      file: 'cu-lines.svg'    },
  { match: 'cu line',       file: 'cu-lines.svg'    },
  { match: 'trans asia',    file: 'trans-asia.svg'  },
  { match: 'cordelia',      file: 'cordelia.svg'    },
  { match: 'econship',      file: 'econship.svg'    },
];

function resolveLogoFile(name) {
  const lower = ` ${name.toLowerCase()} `; // pad with spaces so "one" word-boundary works
  for (const { match, file } of LOGO_MAP) {
    if (lower.includes(match)) return `/logos/${file}`;
  }
  return null;
}

function Initials({ name, size }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
  return (
    <div
      className="rounded-md grid place-items-center font-bold tracking-tight select-none"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        color: 'var(--text)',
        background: 'color-mix(in oklab, var(--text) 8%, transparent)',
        border: '1px solid var(--border)',
        fontFamily: 'JetBrains Mono, monospace',
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
}

export default function CarrierMark({ name, size = 28 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const logoSrc = resolveLogoFile(name);

  if (!logoSrc || imgFailed) {
    return <Initials name={name} size={size} />;
  }

  return (
    <img
      src={logoSrc}
      alt={name}
      width={size}
      height={size}
      onError={() => setImgFailed(true)}
      style={{
        width: size,
        height: size,
        borderRadius: 6,
        objectFit: 'cover',
        flexShrink: 0,
        display: 'block',
      }}
    />
  );
}
