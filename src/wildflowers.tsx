/** Small, print-inspired botanical accents. Decorative and screen-reader silent. */
export default function Wildflowers({ className = "" }: { className?: string }) {
  return (
    <svg className={`wildflowers ${className}`} viewBox="0 0 180 240" fill="none" aria-hidden="true" focusable="false">
      <g stroke="#74794c" strokeWidth="1.5" strokeLinecap="round">
        <path d="M91 230C90 176 64 129 48 85M94 231C111 174 113 106 112 43M93 230C120 193 147 160 149 119M87 229C70 199 41 175 29 142M96 230C105 196 81 146 82 112"/>
        <path d="M99 184C128 157 142 119 139 82M103 177C101 147 94 136 91 124M65 146C48 141 37 126 34 110"/>
      </g>
      <g fill="#8b9160">
        <path d="M85 199Q57 198 52 176Q76 176 85 199Z"/>
        <path d="M78 172Q83 150 71 137Q63 159 78 172Z"/>
        <path d="M105 177Q132 175 137 153Q114 156 105 177Z"/>
        <path d="M111 134Q91 124 95 104Q112 113 111 134Z"/>
        <path d="M111 106Q130 97 127 80Q113 85 111 106Z"/>
        <path d="M53 184Q34 186 24 168Q46 164 53 184Z"/>
        <path d="M128 174Q149 176 158 159Q138 155 128 174Z"/>
        <path d="M118 206Q144 204 151 186Q129 186 118 206Z"/>
      </g>
      <g transform="translate(48 80) rotate(-15)">
        {[0,45,90,135,180,225,270,315].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 1C-6-6-12-19-7-25C-4-28-1-25 0-26C4-29 10-26 9-20C9-11 3-4 0 1Z" fill={a%90===0?'#da8da0':'#e6a3b1'} />)}
        <circle r="6" fill="#ce9c33"/><circle r="2.5" fill="#77703b"/>
        <g stroke="#ae667a" strokeWidth=".7" opacity=".5"><path d="M-3-8-5-21M6-5 17-16M8 3 21 6M-7 4-20 10"/></g>
      </g>
      <g transform="translate(112 40) rotate(12)">
        {[0,40,80,120,160,200,240,280,320].map((a) => <ellipse key={a} cx="0" cy="-12" rx="4.4" ry="10" transform={`rotate(${a})`} fill={a%80===0?'#f0d273':'#f5dfa1'} />)}
        <circle r="6" fill="#bd862e"/><circle r="3" fill="#dca426"/>
      </g>
      <g transform="translate(149 116) rotate(18)">
        <path d="M0 0C-20 1-27-12-17-21C-12-25-3-18 0-11C2-25 15-29 21-19C26-9 12-1 0 0Z" fill="#db8660"/>
        <path d="M0-2C-16-7-25 3-17 12C-8 21 0 10 2 3C8 18 21 16 24 6C25-5 12-10 0-2Z" fill="#e49b6d"/>
        <ellipse rx="5" ry="4" fill="#66583a"/>
      </g>
      <g transform="translate(29 140) rotate(-20)">
        {[0,60,120,180,240,300].map((a) => <ellipse key={a} cy="-8" rx="4" ry="8" transform={`rotate(${a})`} fill="#f1dfb1" />)}
        <circle r="4" fill="#d49f32"/>
      </g>
      <g fill="#8dabc0">
        <ellipse cx="137" cy="81" rx="5" ry="7" transform="rotate(-27 137 81)"/>
        <ellipse cx="145" cy="94" rx="5" ry="7" transform="rotate(30 145 94)"/>
        <ellipse cx="134" cy="107" rx="5" ry="7" transform="rotate(-35 134 107)"/>
        <ellipse cx="137" cy="122" rx="5" ry="7" transform="rotate(28 137 122)"/>
        <ellipse cx="125" cy="135" rx="4.5" ry="6" transform="rotate(-35 125 135)"/>
      </g>
      <g transform="translate(82 110)">
        {[0,72,144,216,288].map((a) => <ellipse key={a} cy="-6" rx="3.5" ry="6" transform={`rotate(${a})`} fill="#b0a1be" />)}
        <circle r="3" fill="#e2bc5e"/>
      </g>
      <g fill="#bc7183"><ellipse cx="33" cy="108" rx="4" ry="6" transform="rotate(-24 33 108)"/><ellipse cx="91" cy="123" rx="3" ry="5" transform="rotate(-20 91 123)"/></g>
    </svg>
  );
}
