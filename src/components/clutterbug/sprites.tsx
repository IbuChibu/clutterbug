// Original hand-pixelled sprites. Each row is one pixel tall; colours are global design tokens.
const SPRITES = [
  [
    "....i......i....",
    ".....i....i.....",
    "......iiii......",
    ".....iiwwii.....",
    "....iiiiiiii....",
    "...irrrirrrii...",
    "..irhrrirrrrri..",
    "..irriiiirriii..",
    "i.irriiirrriir.i",
    "iiirrrrirrrrriii",
    "..irrrrirrrrri..",
    "..iriirirririi..",
    "...irrrirrrri...",
    "....irrirrii....",
    "...i.iiiiii.i...",
    "..i..........i..",
  ],
  [
    ".....i....i.....",
    "......iiii......",
    ".....iwwwwi.....",
    ".....iiiiii.....",
    "...iiggggggii...",
    "..igghgggggggi..",
    "i.iggggiiggggi.i",
    "iiiggggiiggggiii",
    "..iggggiiggggi..",
    "iiiggggiiggggiii",
    "..iggggiiggggi..",
    "...iggggggggi...",
    "....iggggggi....",
    "...i.iiiiii.i...",
    "..i..........i..",
  ],
  [
    "....i......i....",
    ".....iiiiii.....",
    "....iwwwwwwi....",
    "...iwwwwwwwwi...",
    "...iwiiwwiiwi...",
    "....iwwwwwwi....",
    ".....iiiiii.....",
    "....itttttti....",
    "...itwwwwwwti...",
    "..itwwiiiiwwti..",
    "...itwwwwwwti...",
    "....itttttti....",
    ".....itttti.....",
    "....i.iiii.i....",
  ],
  [
    "......i..i......",
    ".......ii.......",
    "..ii..iiii..ii..",
    ".iwwiiittiwwwwi.",
    "iwwwwiittiwwwwwi",
    "iwwtwiittiwtwwwi",
    ".iwwwittiwwwwwi.",
    "..iwwittiwwwwi..",
    "...iwittiwwwi...",
    "..iwwittiwwwwi..",
    ".iwwtiittiwtwwi.",
    "..iwwiittiiwwi..",
    "...ii..ii..ii...",
  ],
  [
    "......i....i....",
    ".......iiii.....",
    "......iwwwwi....",
    ".......iiii.....",
    ".....i.ittti.i..",
    "......iitttii...",
    ".......iiii.....",
    ".....i.ittti.i..",
    "......iitttii...",
    ".......iiii.....",
    "....i.ittttti.i.",
    ".....iitttttii..",
    "......ittttti...",
    ".......iiiii....",
    "......i.....i...",
  ],
  [
    "................",
    "........iiii....",
    "......iittyyti..",
    ".....ityyttyyti.",
    "....itytityyyti.",
    "....itytiityyti.",
    "....ityytttyyti.",
    ".....ityyyyyti..",
    "..i..iityyyti...",
    "..i..i.iiiii....",
    ".iiiiiigggggi...",
    "iwwggggggggggi..",
    "igggggggggggggi.",
    ".iiiiiiiiiiiii..",
  ],
  [
    ".....i....i.....",
    "......iiii......",
    "..ii.iwwwwi.ii..",
    ".iwwiiiiiiiiwwi.",
    "iwwwwiyyyyywwwwi",
    ".iwwityyyytwwi..",
    "..iiityyyytiii..",
    "....itttttti....",
    "...iyyyyyyyyi...",
    "...iyyyyyyyyi...",
    "....itttttti....",
    ".....iyyyyi.....",
    "......iiii......",
    ".......ii.......",
  ],
  [
    "....i.......i...",
    ".....i.....i....",
    "......iiiii.....",
    ".....igggggi....",
    "....igwwggggi...",
    ".....igggggi....",
    "......iiiii.....",
    ".......iggi.....",
    "..ii...igggi....",
    ".iggi..iggggi...",
    "..iggiigggggi...",
    "...igggggggi....",
    "....iiiggii.....",
    "...i...iggi.....",
    "..i.....iggii...",
    ".........iiii...",
  ],
  [
    "......ii........",
    ".....ipwi.......",
    "......ipii......",
    "......ippi......",
    ".....iippi......",
    "....ippi........",
    "....ippi........",
    "....ipii........",
    "....ippi........",
    ".....ippi.......",
    "......ippi......",
    ".......ippi.....",
    "........ippi....",
    ".........ippi...",
    "..........ii....",
    "...i.i.i.i.i....",
  ],
  [
    "................",
    "............ii..",
    "...........iggi.",
    "...iii.iii.iwwi.",
    "..igggigggigggi.",
    ".iggggggggggggi.",
    "igghggghggghggi.",
    "igggggggggggggi.",
    ".iiiiiiiiiiiii..",
    "..i.i.i.i.i.i...",
  ],
  [
    "......i..i......",
    ".......ii.......",
    "......ittti.....",
    ".....itwwtti....",
    "......ittti.....",
    "...iiiitttiiii..",
    "..ittitttttitti.",
    ".ittitttttttitti",
    "..ittitttttitti.",
    "...iitttttttii..",
    ".....ittttti....",
    "......iiiii.....",
    ".....i.....i....",
  ],
  [
    ".......ii.......",
    "..iii..ii..iii..",
    ".ibbbiiiiiibbbi.",
    "ibbhbbiittiibbbi",
    "ibbwbbiittibbwbi",
    "ibbbbbiittibbbbi",
    ".ibbbbiittibbbi.",
    "..ibbiittiibbi..",
    "...ii.iitti.ii..",
    "..ippiiittii ppi".replace(/ /g, ""),
    ".ippppiittippppi",
    "ipphppiittipphpi",
    ".ippppiittipppi.",
    "..ippiittiippi..",
    "...ii..ii..ii...",
  ],
  [
    "......i..i......",
    ".......ii.......",
    "......iwwi......",
    "......iiii......",
    "...iiittttiii...",
    "..ibbiittiibbi..",
    ".ibbbitt ttibbbi.".replace(/ /g, ""),
    "..ibbiittiibbi..",
    "...iiiyyyyiii...",
    ".....iyyyyi.....",
    ".....iyyyyi.....",
    "......iyyi......",
    ".......ii.......",
  ],
  [
    "......i..i......",
    ".......ii.......",
    ".....ibbbbi.....",
    "....ibwwbbbi....",
    ".....ibbbbi.....",
    "..iibbbbbbbbii..",
    ".ibbbbiibbbbbbi.",
    "ibbhbbii bbbbhbbi".replace(/ /g, ""),
    ".ibbbbii bbbbbbi.".replace(/ /g, ""),
    "..ibbbii bbbbbi..".replace(/ /g, ""),
    "...ibbbbbbbbi...",
    "....ibbbbbbi....",
    "...i.iiiiii.i...",
    "..i..........i..",
  ],
  [
    ".....i......i...",
    "......i....i....",
    ".......iiii.....",
    "......iggggi....",
    ".....igwwgggi...",
    "......iggggi....",
    ".......iggi.....",
    "..i....igggi....",
    "..iggi.iggggi...",
    "...iggigggggi...",
    "....iggggggi....",
    ".....iiggii.....",
    "....i..iggi.....",
    "...i....iggii...",
    "..i......iiii...",
  ],
  [
    ".......ii.......",
    "..iii..ii..iii..",
    ".ipppiiiiii bbi.".replace(/ /g, ""),
    "ipphppiitti bbbbi".replace(/ /g, ""),
    "ipppppiitti bbbbi".replace(/ /g, ""),
    ".ipppiittiibbbi.",
    "..ippiittiibbi..",
    "...ii.iitti.ii..",
    "..iggiiittiiyyi.",
    ".iggggiittiyyyyi",
    "igghggiittiyyhyi",
    ".iggggiittiyyyi.",
    "..iggiittiiyyi..",
    "...ii..ii..ii...",
  ],
  [
    "...i........i...",
    "...ii......ii...",
    "...iti....iti...",
    "....itiiii ti...".replace(/ /g, ""),
    "...ittttttttti..",
    "...itwwttwwtti..",
    "....ittttttti...",
    "...ittttttttti..",
    "..itttrrrrtttti.",
    ".ittrrtiitrrttti",
    "..itrrtiitrrtti.",
    "..itrrtiitrrtti.",
    "...ittrrrrttti..",
    "....ittttttti...",
    "...i.iiiiii.i...",
    "..i..........i..",
  ],
  [
    ".....y.y.y......",
    ".....iyyyi......",
    ".....iyyyi......",
    "......iiii......",
    "..ii.iwwwwi.ii..",
    ".iwwiiiiiiiiwwi.",
    "iwwwwiyyyyywwwwi",
    ".iwwityyyytwwi..",
    "..iiityyyytiii..",
    "....itttttti....",
    "...iyyyyyyyyi...",
    "...iyyyyyyyyi...",
    "....itttttti....",
    ".....iyyyyi.....",
    "......iiii......",
    ".......ii.......",
  ],
  [
    "....i......i....",
    "....ii....ii....",
    ".....iyyyyi.....",
    ".....iwwwwi.....",
    ".....iyyyyi.....",
    "...iiyyyyyyii...",
    "..iyyhyyyhyyyi..",
    "i.iyyyyiiyyyyi.i",
    "iiiyyyyiiyyyyiii",
    "..iyyyyiiyyyyi..",
    "iiiyyyyiiyyyyiii",
    "..iyyhyiiyhyyi..",
    "...iyyyyyyyyi...",
    "....iyyyyyyi....",
    "...i.iiiiii.i...",
    "..i..........i..",
  ],
  [
    "....y..y..y.....",
    "....iyyyy yi....".replace(/ /g, ""),
    ".....iyyyi......",
    "......iiii......",
    ".....iiwwii.....",
    "....iiiiiiii....",
    "...irrrirrrii...",
    "..iryrrirryrri..",
    "i.irriiirrriir.i",
    "iiirrrrirrrrriii",
    "..iryrrirryrri..",
    "..iriiiriiirii..",
    "...irrrirrrri...",
    "....irrirrii....",
    "...i.iiiiii.i...",
    "..i..........i..",
  ],
];
export function BugSprite({
  id = 1,
  silhouette = false,
  className = "",
}: {
  id?: number;
  silhouette?: boolean;
  className?: string;
}) {
  const rows = SPRITES[id - 1] ?? SPRITES[0] ?? [];
  return (
    <svg
      viewBox="-1 -1 18 18"
      className={`bug-sprite ${silhouette ? "silhouette" : ""} ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((r, y) =>
        [...r].map((c, x) =>
          c === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              className={`sprite-${c}`}
              data-antenna={id === 1 && y === 0 ? (x < 8 ? "left" : "right") : undefined}
            />
          ),
        ),
      )}
    </svg>
  );
}
export function Garden() {
  const trees = [
    { x: 705, y: 100, s: 1.3 },
    { x: 860, y: 65, s: 1.9 },
    { x: 990, y: 120, s: 1.2 },
  ];
  return (
    <svg
      className="garden"
      viewBox="0 0 1100 286"
      preserveAspectRatio="xMidYMax slice"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path
        d="M0 239H45V228H108V240H174V231H241V240H365V228H460V238H580V208H628V190H686V202H750V178H820V192H880V173H947V188H1030V166H1100V286H0Z"
        fill="var(--hill)"
      />
      <path
        d="M0 260H50V250H150V261H270V250H420V260H530V245H645V257H780V246H850V257H990V244H1100V286H0Z"
        fill="var(--grass)"
      />
      {trees.map(({ x, y, s }) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M30 44H39V110H30Z" fill="var(--sprite-brown)" />
          <path
            d="M20 0H48V9H59V20H68V43H60V56H47V62H18V53H6V42H0V22H8V11H20Z"
            fill="var(--tree)"
          />
          <path d="M20 9H48V17H58V28H46V20H20V28H9V20H20Z" fill="var(--leaf)" />
          <path d="M11 41H22V49H49V42H60V52H48V57H20V50H11Z" fill="var(--primary)" opacity=".3" />
        </g>
      ))}
      <path
        d="M610 254H620V244H633V239H650V245H661V255H675V272H610ZM951 262H961V249H978V244H994V250H1008V260H1020V279H951Z"
        fill="var(--tree)"
      />
      {[587, 700, 767, 843, 930, 1041].map((x, i) => (
        <g key={x} transform={`translate(${x} ${264 + (i % 2) * 9})`}>
          <path d="M0 0H3V8H0ZM-3 3H0V6H-3ZM3 1H6V4H3Z" fill="var(--primary)" />
          {i % 2 === 0 && (
            <>
              <rect x="-2" y="-3" width="7" height="4" fill="var(--sprite-paper)" />
              <rect x="0" y="-2" width="3" height="3" fill="var(--ochre)" />
            </>
          )}
        </g>
      ))}
      <path d="M766 53H774V46H782V53H790V61H782V68H774V61H766Z" fill="var(--ochre)" />
      <path d="M1013 34H1018V29H1023V34H1028V39H1023V44H1018V39H1013Z" fill="var(--ochre)" />
    </svg>
  );
}
