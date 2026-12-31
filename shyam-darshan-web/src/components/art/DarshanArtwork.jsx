import React from 'react';
import { useLanguage } from '../../app/LanguageProvider.jsx';

export function DarshanArtwork() {
  const { content } = useLanguage();
  return (
    <svg
      className="darshan-art"
      viewBox="0 0 520 520"
      role="img"
      aria-label={content.brand.artLabel}
    >
      <defs>
        <radialGradient id="sun" cx="42%" cy="35%" r="70%">
          <stop stopColor="#fff3cf" />
          <stop offset=".55" stopColor="#dfbf85" />
          <stop offset="1" stopColor="#a98d6a" />
        </radialGradient>
        <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#f5dfaa" />
          <stop offset="1" stopColor="#9b825e" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#eeb36e" stopOpacity=".42" />
          <stop offset="1" stopColor="#eeb36e" stopOpacity="0" />
        </radialGradient>
        <pattern id="grain" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".7" fill="#fff3cd" opacity=".32" />
        </pattern>
        <path id="petal" d="M260 30 Q276 52 260 75 Q244 52 260 30Z" />
      </defs>
      <circle cx="260" cy="255" r="253" fill="url(#halo)" />
      <g fill="none" stroke="#e9b978" opacity=".4">
        {[216, 224, 237].map((radius) => (
          <circle key={radius} cx="260" cy="255" r={radius} />
        ))}
        <circle cx="260" cy="255" r="207" strokeDasharray="2 6" />
      </g>
      <g fill="#efc48c" opacity=".42">
        {Array.from({ length: 36 }, (_, i) => (
          <use key={i} href="#petal" transform={`rotate(${i * 10} 260 255)`} />
        ))}
      </g>
      <circle cx="260" cy="255" r="181" fill="url(#sun)" />
      <circle cx="260" cy="255" r="181" fill="url(#grain)" />
      <circle cx="260" cy="255" r="173" fill="none" stroke="#fff0bc" opacity=".65" />
      <g fill="#93866e" opacity=".55">
        <path d="M81 333 Q126 290 170 323 Q213 272 258 321 Q315 285 366 322 Q402 302 439 330 L439 354 L81 354Z" />
      </g>
      <g fill="url(#stone)" stroke="#655947" strokeWidth="2" strokeLinejoin="round">
        <path d="M260 117 L269 136 264 145 264 155 256 155 256 145 251 136Z" />
        <path d="M260 151 Q242 162 241 180 L230 190 234 202 220 214 222 225 207 238 210 251 193 264 196 279 183 294 337 294 324 279 327 264 310 251 313 238 298 225 300 214 286 202 290 190 279 180 Q278 162 260 151Z" />
        {[
          [239, 181, 42],
          [232, 202, 56],
          [220, 225, 80],
          [207, 251, 106],
          [194, 279, 132]
        ].map(([x, y, w]) => (
          <path key={y} d={`M${x} ${y} h${w} l4 7 h-${w + 8}Z`} />
        ))}
        <path d="M151 289 L185 270 219 289 214 299 156 299Z M301 289 L335 270 369 289 364 299 306 299Z" />
        <path d="M158 299 H212 V358 H158Z M308 299 H362 V358 H308Z" />
        <path d="M209 295 H311 V367 H209Z" />
        <path d="M202 291 H318 L312 300 H208Z" />
        <path d="M146 354 H374 V365 H146Z M136 366 H384 V376 H136Z M125 378 H395 V389 H125Z M113 391 H407 V400 H113Z" />
      </g>
      <g fill="#655947">
        <path d="M239 365 V332 Q239 311 260 305 Q281 311 281 332 V365Z" />
        <path d="M175 349 V323 Q185 309 195 323 V349Z M325 349 V323 Q335 309 345 323 V349Z" />
      </g>
      <g stroke="#ffe3a6" strokeWidth="2" opacity=".8">
        <path d="M219 305 V357 M230 305 V357 M290 305 V357 M301 305 V357" />
        <path d="M164 303 V350 M205 303 V350 M315 303 V350 M356 303 V350" />
      </g>
      <g fill="#f8d695">
        {[
          [95, 185],
          [418, 173],
          [107, 283],
          [408, 279],
          [173, 105],
          [354, 103]
        ].map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 5} l2 5 -2 5 -2 -5Z`} />
        ))}
      </g>
    </svg>
  );
}

export function LotusMark() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="lotus-mark">
      <path
        d="M20 31 C8 29 5 22 5 15 C13 16 18 20 20 28 C22 20 27 16 35 15 C35 22 32 29 20 31Z M20 27 C12 19 15 11 20 5 C25 11 28 19 20 27Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
