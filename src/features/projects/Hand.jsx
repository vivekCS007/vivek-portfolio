const joints = [
  [292, 297],
  [261, 221],
  [224, 204],
  [196, 181],
  [267, 186],
  [250, 151],
  [236, 117],
  [226, 97],
  [297, 179],
  [287, 128],
  [282, 88],
  [276, 52],
  [326, 175],
  [329, 126],
  [333, 93],
  [336, 61],
  [349, 202],
  [357, 172],
  [373, 138],
  [384, 107],
]

export function Hand() {
  return (
    <svg viewBox="0 0 600 400" fill="none" stroke="currentColor" strokeWidth="2">
      <defs>
        <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1" fill="currentColor" stroke="none" />
        </pattern>
      </defs>
      <path
        fill="url(#dots)"
        strokeWidth="4"
        d="M250 332c2-66-36-84-63-142q-7-25 16-20c19 4 31 34 42 32l-31-97q-6-27 17-20c11 5 31 68 41 82l-9-105q0-28 22-18c12 5 15 92 21 110l16-94q7-22 23-11c12 11-11 92-7 125l29-62c9-23 34-24 29 2l-32 111c-1 58-34 63-28 107Z"
      />
      <path d="m292 297-31-76-37-17-28-23m96 116-25-111-17-35-14-34-10-20m66 200 5-118-10-51-5-40-6-36m16 245 34-122 3-49 4-33 3-32m-44 236 57-95 8-30 16-34 11-31M267 186l30-7 29-4 23 27" />
      <g fill="#fff" stroke="none">
        {joints.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="5" />
        ))}
      </g>
      <path
        strokeWidth="3"
        stroke="#fff"
        d="M145 80V32h48m213 0h48v48M145 298v48h48m213 0h48v-48"
      />
    </svg>
  )
}
