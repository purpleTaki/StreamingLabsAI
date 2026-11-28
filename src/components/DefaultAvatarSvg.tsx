import React from 'react';

interface DefaultAvatarSvgProps {
  isTalking: boolean;
  isBlinking: boolean;
}

export const DefaultAvatarSvg: React.FC<DefaultAvatarSvgProps> = ({
  isTalking,
  isBlinking,
}) => {
  return (
    <svg
      viewBox="0 0 320 320"
      className="w-full h-full max-w-[270px] max-h-[270px] select-none drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
      role="img"
      aria-label={`Built-in character avatar (${isTalking ? 'talking' : 'idle'}, ${
        isBlinking ? 'blinking' : 'eyes open'
      })`}
    >
      <defs>
        <linearGradient id="avatarBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="100%" stopColor="#FDE6CC" />
        </linearGradient>
        <linearGradient id="headphoneBandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#475569" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="hoodieGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Headphone headband */}
      <path
        d="M 64 166 C 64 78, 256 78, 256 166"
        fill="none"
        stroke="url(#headphoneBandGrad)"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d="M 76 154 C 76 88, 244 88, 244 154"
        fill="none"
        stroke="#64748B"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Cat-ear attachments on headband */}
      <path
        d="M 75 112 L 62 66 L 108 88 Z"
        fill="#334155"
        stroke="#1E293B"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M 80 103 L 72 79 L 97 92 Z" fill="#34D399" opacity="0.85" />

      <path
        d="M 245 112 L 258 66 L 212 88 Z"
        fill="#334155"
        stroke="#1E293B"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M 240 103 L 248 79 L 223 92 Z" fill="#34D399" opacity="0.85" />

      {/* Shoulders / Cozy Collar */}
      <path
        d="M 86 286 C 92 238, 122 224, 160 224 C 198 224, 228 238, 234 286 Z"
        fill="url(#hoodieGrad)"
        stroke="#1E293B"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      {/* Collar strings */}
      <path
        d="M 142 234 L 140 264 M 178 234 L 180 264"
        stroke="#ECFDF5"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Left & Right Headphone Ear Cups */}
      <rect
        x="48"
        y="142"
        width="32"
        height="64"
        rx="14"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="4"
      />
      <rect x="55" y="156" width="8" height="36" rx="4" fill="#34D399" />

      <rect
        x="240"
        y="142"
        width="32"
        height="64"
        rx="14"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="4"
      />
      <rect x="257" y="156" width="8" height="36" rx="4" fill="#34D399" />

      {/* Main Head / Face */}
      <rect
        x="72"
        y="96"
        width="176"
        height="152"
        rx="74"
        fill="url(#avatarBodyGrad)"
        stroke="#1E293B"
        strokeWidth="5"
      />

      {/* Hair tuft */}
      <path
        d="M 118 98 C 128 78, 152 80, 158 94 C 166 78, 188 82, 194 98"
        fill="#334155"
        stroke="#1E293B"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Soft Cheek Blush */}
      <ellipse cx="104" cy="186" rx="14" ry="8" fill="#FB7185" opacity="0.34" />
      <ellipse cx="216" cy="186" rx="14" ry="8" fill="#FB7185" opacity="0.34" />

      {/* Eyes: Open vs Blinking */}
      {isBlinking ? (
        <g stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" fill="none">
          {/* Happy/relaxed closed eyes */}
          <path d="M 103 166 Q 118 176 133 166" />
          <path d="M 187 166 Q 202 176 217 166" />
        </g>
      ) : (
        <g>
          {/* Left Eye */}
          <ellipse cx="118" cy="164" rx="14" ry="17" fill="#1E293B" />
          <circle cx="113" cy="157" r="5" fill="#FFFFFF" />
          <circle cx="123" cy="170" r="2.5" fill="#FFFFFF" opacity="0.85" />

          {/* Right Eye */}
          <ellipse cx="202" cy="164" rx="14" ry="17" fill="#1E293B" />
          <circle cx="197" cy="157" r="5" fill="#FFFFFF" />
          <circle cx="207" cy="170" r="2.5" fill="#FFFFFF" opacity="0.85" />
        </g>
      )}

      {/* Subtle eyebrows */}
      <path
        d={isTalking ? 'M 106 138 Q 118 133 130 138' : 'M 106 141 Q 118 138 130 141'}
        fill="none"
        stroke="#475569"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d={isTalking ? 'M 190 138 Q 202 133 214 138' : 'M 190 141 Q 202 138 214 141'}
        fill="none"
        stroke="#475569"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Mouth: Open (Talking) vs Closed (Idle) */}
      {isTalking ? (
        <g>
          <path
            d="M 142 192 Q 160 187 178 192 C 181 214, 171 224, 160 224 C 149 224, 139 214, 142 192 Z"
            fill="#881337"
            stroke="#1E293B"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          {/* Tongue */}
          <path
            d="M 147 211 Q 160 202 173 211 C 170 220, 165 222, 160 222 C 155 222, 150 220, 147 211 Z"
            fill="#FB7185"
          />
        </g>
      ) : (
        <path
          d="M 145 196 Q 160 207 175 196"
          fill="none"
          stroke="#1E293B"
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}

      {/* Mic boom arm near mouth */}
      <path
        d="M 64 196 Q 82 214 114 210"
        fill="none"
        stroke="#334155"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <ellipse
        cx="118"
        cy="209"
        rx="8"
        ry="5.5"
        fill={isTalking ? '#10B981' : '#475569'}
        stroke="#0F172A"
        strokeWidth="2.5"
      />
    </svg>
  );
};
