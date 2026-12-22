import { BugSprite } from "./sprites";

// A pixel-art viewfinder for the empty frame. The player's own photo replaces it.
export function MissionViewfinder() {
  return (
    <div className="mission-viewfinder" aria-hidden="true">
      <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
        <path fill="#bde2e4" d="M0 0H160V100H0z" />
        <path fill="#d7eddf" d="M0 39H160V100H0z" />
        <path fill="#f6f2cb" d="M0 53H160V100H0z" />
        <g fill="var(--sprite-paper)">
          <path d="M0 26H9V22H15V18H26V21H31V25H38V28H0zM112 36H119V32H125V27H136V30H142V34H154V37H112zM49 12H55V9H62V12H68V14H49z" />
          <path d="M26 37H38V39H26zM139 18H151V20H139z" />
        </g>
        <path
          fill="#a3c9aa"
          d="M0 55H10V51H18V48H31V52H39V56H48V60H103V55H111V51H119V47H128V44H141V48H152V51H160V100H0z"
        />
        <path
          fill="var(--hill)"
          d="M0 60H14V57H34V60H46V63H61V65H108V62H116V59H130V56H160V100H0z"
        />
        <path
          fill="var(--grass)"
          d="M0 63H12V66H23V68H40V70H57V72H100V70H117V67H137V64H151V61H160V100H0z"
        />
        {[
          [-3, 64],
          [13, 70],
          [148, 69],
          [162, 62],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path fill="var(--sprite-brown)" d="M-2 -6H2V8H-2z" />
            <path
              fill="var(--primary)"
              d="M-5 -26H5V-23H9V-19H12V-7H9V-4H-9V-7H-12V-19H-9V-23H-5z"
            />
            <path fill="var(--tree)" d="M-5 -26H5V-23H9V-12H6V-9H-5V-11H-12V-19H-9V-23H-5z" />
            <path fill="var(--grass)" d="M-5 -23H1V-20H-5V-17H-9V-20H-5z" />
          </g>
        ))}
        <path
          fill="#88b76a"
          d="M0 69H12V72H29V75H45V77H62V79H94V77H119V74H133V71H151V68H160V100H0z"
        />
        <path
          fill="var(--leaf)"
          d="M0 80H19V83H31V86H49V89H64V91H102V88H122V84H141V81H160V100H0z"
        />
        <path fill="var(--primary)" opacity=".5" d="M61 76H68V75H92V76H99V78H92V79H68V78H61z" />
        {[
          [16, 81],
          [34, 87],
          [51, 81],
          [72, 96],
          [96, 89],
          [115, 82],
          [132, 91],
          [147, 79],
        ].map(([x, y], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <path fill="var(--primary)" d="M0 1H1V6H0V5H-2V3H0zM2 3V2H4V3z" />
            <path
              fill={i % 3 === 0 ? "var(--sprite-yellow)" : "var(--sprite-paper)"}
              d="M-1 -3H2V-1H4V1H2V3H-1V1H-3V-1H-1z"
            />
            <path fill="var(--ochre)" d="M-1 -1H2V1H-1z" />
          </g>
        ))}
        <g fill="var(--sprite-paper)">
          <path d="M43 34H45V38H49V40H45V44H43V40H39V38H43zM116 49H118V52H121V54H118V57H116V54H113V52H116z" />
          <path d="M35 51H37V53H35zM110 17H112V19H110zM128 43H130V45H128z" />
        </g>
        {/* Film camera with a cream body, forest green grip and glass lens. */}
        <g transform="translate(54 35)">
          <path fill="var(--ink)" d="M0 4H3V1H8V-3H17V1H20V-5H33V1H49V4H52V32H49V35H3V32H0z" />
          <path fill="var(--sprite-red)" d="M10 -1H15V1H10z" />
          <path fill="var(--sprite-paper)" d="M3 5H5V3H22V-3H31V3H47V5H49V30H47V32H5V30H3z" />
          <path fill="var(--border)" d="M3 29H49V31H47V32H5V31H3z" />
          <path fill="var(--ink)" d="M3 11H49V28H3zM38 5H46V9H38zM24 -1H29V2H24z" />
          <path fill="var(--primary)" d="M3 13H49V26H3z" />
          <path fill="var(--leaf)" d="M3 13H10V26H3zM40 13H49V15H40z" />
          <path fill="var(--ochre)" d="M40 6H44V8H40z" />
          <path
            fill="var(--ink)"
            d="M20 4H32V6H36V10H39V14H40V22H38V26H35V29H31V31H21V29H17V26H14V22H12V14H13V10H16V6H20z"
          />
          <path
            fill="var(--sprite-paper)"
            d="M21 6H31V8H35V12H37V23H34V26H31V28H21V26H18V23H15V12H17V8H21z"
          />
          <path
            fill="var(--ink)"
            d="M22 9H30V11H33V14H35V21H33V24H30V26H22V24H19V21H17V14H19V11H22z"
          />
          <path fill="#49818a" d="M22 12H30V14H32V21H29V23H23V21H20V15H22z" />
          <path fill="#24434c" d="M24 15H30V21H23V17H24z" />
          <path fill="var(--sprite-paper)" d="M21 13H25V17H21zM28 20H30V22H28z" />
        </g>
        <svg x="86" y="16" width="21" height="21">
          <BugSprite />
        </svg>
      </svg>
    </div>
  );
}
