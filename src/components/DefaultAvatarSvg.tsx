import React from 'react';
import { ExpressionId } from '../types/avatar';

interface DefaultAvatarSvgProps {
  isTalking: boolean;
  isBlinking: boolean;
  expression?: ExpressionId;
}

export const DefaultAvatarSvg: React.FC<DefaultAvatarSvgProps> = ({
  isTalking,
  isBlinking,
  expression = 'neutral',
}) => {
  const isHappy = expression === 'happy';
  const isAngry = expression === 'angry';
  const isShocked = expression === 'shocked';

  const eyeRadiusY = isShocked ? 20 : 17;
  const eyeRadiusX = isShocked ? 16 : 14;

  return (
    <svg
      viewBox="0 0 320 320"
      className="w-full h-full max-w-[270px] max-h-[270px] select-none drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
      role="img"
      aria-label={`Built-in character avatar (${expression}, ${
        isTalking ? 'talking' : 'idle'
      }, ${isBlinking ? 'blinking' : 'eyes open'})`}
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
      <ellipse
        cx="104"
        cy="186"
        rx="14"
        ry="8"
        fill={isAngry ? '#F43F5E' : '#FB7185'}
        opacity={isHappy ? 0.5 : isAngry ? 0.42 : 0.34}
      />
      <ellipse
        cx="216"
        cy="186"
        rx="14"
        ry="8"
        fill={isAngry ? '#F43F5E' : '#FB7185'}
        opacity={isHappy ? 0.5 : isAngry ? 0.42 : 0.34}
      />

      {/* Eyes: Open vs Blinking + Expression */}
      {isBlinking ? (
        <g stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" fill="none">
          {isHappy ? (
            <>
              <path d="M 103 168 Q 118 156 133 168" />
              <path d="M 187 168 Q 202 156 217 168" />
            </>
          ) : (
            <>
              <path d="M 103 166 Q 118 176 133 166" />
              <path d="M 187 166 Q 202 176 217 166" />
            </>
          )}
        </g>
      ) : isHappy ? (
        <g stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" fill="none">
          <path d="M 103 168 Q 118 150 133 168" />
          <path d="M 187 168 Q 202 150 217 168" />
        </g>
      ) : isShocked ? (
        <g>
          <ellipse
            cx="118"
            cy="163"
            rx={eyeRadiusX}
            ry={eyeRadiusY}
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="4.5"
          />
          <circle cx="118" cy="164" r="6" fill="#1E293B" />
          <circle cx="115" cy="160" r="2.5" fill="#FFFFFF" />

          <ellipse
            cx="202"
            cy="163"
            rx={eyeRadiusX}
            ry={eyeRadiusY}
            fill="#FFFFFF"
            stroke="#1E293B"
            strokeWidth="4.5"
          />
          <circle cx="202" cy="164" r="6" fill="#1E293B" />
          <circle cx="199" cy="160" r="2.5" fill="#FFFFFF" />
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

      {/* Eyebrows by Expression */}
      {isAngry ? (
        <g stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" fill="none">
          <path d="M 103 137 L 133 148" />
          <path d="M 217 137 L 187 148" />
        </g>
      ) : isShocked ? (
        <g stroke="#475569" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M 104 132 Q 118 122 132 132" />
          <path d="M 188 132 Q 202 122 216 132" />
        </g>
      ) : (
        <g stroke="#475569" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d={isTalking ? 'M 106 138 Q 118 133 130 138' : 'M 106 141 Q 118 138 130 141'} />
          <path d={isTalking ? 'M 190 138 Q 202 133 214 138' : 'M 190 141 Q 202 138 214 141'} />
        </g>
      )}

      {/* Mouth: Open (Talking) vs Closed (Idle) + Expression */}
      {isShocked ? (
        <ellipse
          cx="160"
          cy={isTalking ? 206 : 202}
          rx={isTalking ? 14 : 10}
          ry={isTalking ? 18 : 13}
          fill="#881337"
          stroke="#1E293B"
          strokeWidth="4.5"
        />
      ) : isTalking ? (
        <g>
          <path
            d={
              isAngry
                ? 'M 140 198 Q 160 189 180 198 C 181 215, 171 221, 160 221 C 149 221, 139 215, 140 198 Z'
                : 'M 142 192 Q 160 187 178 192 C 181 214, 171 224, 160 224 C 149 224, 139 214, 142 192 Z'
            }
            fill="#881337"
            stroke="#1E293B"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path
            d="M 147 211 Q 160 202 173 211 C 170 220, 165 222, 160 222 C 155 222, 150 220, 147 211 Z"
            fill="#FB7185"
          />
        </g>
      ) : isAngry ? (
        <path
          d="M 144 203 Q 160 194 176 203"
          fill="none"
          stroke="#1E293B"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ) : isHappy ? (
        <path
          d="M 142 194 Q 160 212 178 194"
          fill="none"
          stroke="#1E293B"
          strokeWidth="5"
          strokeLinecap="round"
        />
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
