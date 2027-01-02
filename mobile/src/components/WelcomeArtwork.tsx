import React from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export function EntryLogo({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 56 / 68} viewBox="0 0 68 56">
      <Path
        d="M7 52V13L18 3H59Q61 3 61 6V52M20 4V52M48 4V52M3 53H26M42 53H65"
        fill="none" stroke="#fff" strokeWidth={5.5} strokeLinecap="square" strokeLinejoin="round"
      />
      <Ellipse cx="33" cy="27" rx="5.5" ry="4" fill="#fff" />
      <Circle cx="13.5" cy="21" r="2" fill="#fff" />
      <Circle cx="54" cy="16" r="2.5" fill="#fff" />
    </Svg>
  );
}

export function GateHeroIllustration({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 182 / 200} viewBox="0 0 200 182">
      <Ellipse cx="100" cy="91" rx="100" ry="91" fill="#e1effd" />
      <G fill="#10325b">
        {[41, 159].map(x => (
          <G key={x}>
            <Circle cx={x} cy="58" r="5.5" />
            <Rect x={x - 10} y="61" width="20" height="6" rx="1.5" />
            <Rect x={x - 7} y="66" width="14" height="69" />
            <Rect x={x - 11} y="132" width="22" height="7" rx="1.5" />
          </G>
        ))}
        <Path
          d="M54 128V72C70 69 76 47 100 47S130 69 146 72V128Z
             M65 68V128M76 58V128M87 51V128M113 51V128M124 58V128M135 68V128"
          fill="none" stroke="#10325b" strokeWidth="5" strokeLinejoin="round"
        />
        <Rect x="95" y="46" width="10" height="83" />
        <Rect x="96" y="40" width="8" height="8" rx="2" />
        <Rect x="97" y="89" width="6" height="3" rx="1.5" fill="#b4d4f1" />
      </G>
      <Path
        d="M160 101Q173 108 190 111V135Q190 156 160 170Q130 156 130 135V111Q147 108 160 101Z"
        fill="#f9fbff" stroke="#f9fbff" strokeWidth="6" strokeLinejoin="round"
      />
      <Path
        d="M160 107Q171 113 184 116V134Q184 151 160 163Q136 151 136 134V116Q149 113 160 107Z"
        fill="#00b286" stroke="#0c2b50" strokeWidth="4.5" strokeLinejoin="round"
      />
      <Path d="M150 133L157 140L172 126" fill="none" stroke="#fff" strokeWidth="5" />
    </Svg>
  );
}

export function IndividualCardIllustration({ height }: { height: number }) {
  return (
    <Svg width={height * 180 / 172} height={height} viewBox="0 0 180 172">
      <Defs>
        <LinearGradient id="uniform" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#20579e" />
          <Stop offset="1" stopColor="#2a65b8" />
        </LinearGradient>
        <LinearGradient id="parcel" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0" stopColor="#e6aa68" />
          <Stop offset="1" stopColor="#c68950" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="90" cy="86" rx="89" ry="86" fill="#deedfd" />
      <Path d="M33 136H52L50 166Q50 170 46 170H35Q30 170 30 165Z" fill="#ffc698" />
      <Path
        d="M29 144C36 108 37 102 58 95L76 87H102L122 94Q139 99 143 118L132 150H122V164Q88 177 53 163V149Z"
        fill="url(#uniform)" stroke="#154984" strokeWidth="1.3"
      />
      <Path d="M54 123V149M89 103V169M31 141L53 146" stroke="#184a89" strokeWidth="1.4" />
      <Path d="M68 93L77 84H102L112 93L108 107L98 101L89 105L80 101L72 107Z" fill="#21569c" stroke="#124480" strokeWidth="1.5" />
      <Path d="M77 73H102V92L89 103L77 92Z" fill="#ffc696" />
      <Path d="M77 76H102V85Q91 94 77 85Z" fill="#efa976" />
      <Path
        d="M68 53C62 49 61 64 69 65Q74 83 89 83Q104 83 109 65C116 65 117 49 110 53V38H68Z"
        fill="#ffcc9e"
      />
      <Path d="M67 42L68 52L71 58L73 45L105 46L108 57L112 50V42Z" fill="#173150" />
      <Path d="M66 47V39Q66 21 88 18Q111 19 112 43Z" fill="url(#uniform)" />
      <Path d="M66 42Q84 33 109 42Q126 49 112 49L90 46Q76 44 66 48Z" fill="#123e75" />
      <Rect x="92" y="114" width="67" height="56" rx="3.5" fill="url(#parcel)" stroke="#bc814b" />
      <Path d="M119 114H131V133H119Z" fill="#f5c892" />
      <Path d="M119 153H131V170H119Z" fill="#b27540" opacity="0.65" />
      <Rect x="132" y="122" width="19" height="15" rx="1" fill="#fff9ee" />
      <Path d="M136 126H147M136 129H147M136 132H143" stroke="#cbb6a0" strokeWidth="1.3" />
      <Rect x="149" y="147" width="14" height="17" rx="6" fill="#ffcc9e" />
    </Svg>
  );
}

export function AdminCardIllustration({ height }: { height: number }) {
  return (
    <Svg width={height * 236 / 172} height={height} viewBox="0 0 236 172">
      <Defs>
        <LinearGradient id="office" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0" stopColor="#669be0" />
          <Stop offset="1" stopColor="#4b80cb" />
        </LinearGradient>
        <LinearGradient id="suit" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor="#233e60" />
          <Stop offset="1" stopColor="#122d4e" />
        </LinearGradient>
      </Defs>
      <Ellipse cx="90" cy="86" rx="89" ry="86" fill="#deedfd" />
      <Rect x="191" y="74" width="38" height="83" rx="2" fill="#2c64b0" />
      <Rect x="144" y="17" width="60" height="140" rx="3" fill="url(#office)" />
      {[30, 51, 72, 89, 108].map(y => (
        <G key={y} fill="#c0e0ff">
          <Rect x="154" y={y} width="8" height="12" />
          <Rect x="170" y={y} width="8" height="12" />
          <Rect x="186" y={y} width="8" height="12" />
        </G>
      ))}
      <Path d="M212 86H221V98H212ZM212 106H221V118H212ZM212 127H221V139H212Z" fill="#afcff5" />
      <Rect x="165" y="131" width="18" height="25" rx="1" fill="#336eb8" />
      <Rect x="129" y="154" width="106" height="5" rx="2.5" fill="#5589d1" />
      <Path d="M70 87H100V105L85 117L70 105Z" fill="#ffc596" />
      <Path d="M70 89H100V98Q87 111 70 98Z" fill="#efab7e" />
      <Path d="M23 141Q25 119 42 114L65 105H104L127 114Q144 119 144 137V153Q113 176 76 170Q42 165 23 141Z" fill="url(#suit)" />
      <Path d="M70 103L85 114L100 103L106 107L90 161H80L64 107Z" fill="#fff" />
      <Path d="M85 114L92 120L88 127L94 167L85 170L76 167L82 127L78 120Z" fill="#245396" />
      <Path d="M65 104L82 170L55 132L61 127L52 124L55 110ZM105 104L88 170L114 132L108 127L117 124L114 110Z" fill="#2a4566" />
      <Path
        d="M59 64C53 60 53 78 61 79Q68 100 85 100Q102 100 109 79C116 78 117 59 111 64V48Q88 22 59 46Z"
        fill="#ffcd9e"
      />
      <Path
        d="M58 62Q54 38 65 35Q81 19 101 31Q117 36 110 65L107 68Q104 40 97 46Q85 53 69 47Q63 45 63 68Z"
        fill="#182f4d"
      />
    </Svg>
  );
}

function StreetTree({ x }: { x: number }) {
  return (
    <G x={x}>
      <Path d="M-5 584L-3 461H3L5 584Z" fill="#c6d7ef" />
      <Path
        d="M-4 524C-31 536 -58 513 -54 491Q-75 465 -53 440Q-57 412 -32 404
           C-26 363 25 362 30 403Q58 409 52 447Q77 469 53 498Q44 536 5 524Z"
        fill="#cee6f1"
      />
    </G>
  );
}

export function CityBackdrop() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 1536 584" preserveAspectRatio="none">
      <Path d="M0 65L40 53L162 91V153L195 162V341L219 350V571H0Z" fill="#edf4fd" />
      <Path d="M0 65L40 53V571H0Z" fill="#e5eefb" />
      <Path d="M40 88L162 119V571H40Z" fill="#f2f7fe" />
      <Path d="M162 153L195 162V571H162Z" fill="#eaf2fd" />
      {[0, 1, 2, 3, 4].map(row => (
        <G key={row} y={row * 67} fill="#dfebfc">
          <Path d="M65 126L94 133V174L65 167Z M112 139L140 146V186L112 180Z" />
        </G>
      ))}
      <Path d="M94 466H171V484H141V571H116V484H94Z" fill="#e5effc" />
      <Path d="M1536 12L1488 0L1391 38V105L1337 123V333L1311 338V571H1536Z" fill="#eef5fd" />
      <Path d="M1488 0L1536 12V571H1496Z" fill="#e4eefc" />
      <Path d="M1408 59L1468 37V47L1408 69Z M1519 137L1536 142V185L1519 181Z" fill="#e4effc" />
      <Path d="M1347 146L1488 97L1496 571H1347Z" fill="#f1f6fe" />
      {[0, 1, 2, 3, 4].map(row => (
        <G key={row} y={row * 72} fill="#dfebfc">
          <Path d="M1368 171L1389 164V205L1368 211Z M1406 159L1427 152V194L1406 200Z M1444 147L1467 140V183L1444 190Z" />
        </G>
      ))}
      <Path d="M163 571V545C163 528 184 523 192 541Q217 544 202 571Z M1324 571Q1318 553 1330 552Q1342 535 1354 553Q1371 552 1371 571Z" fill="#d9ebf4" />
      <Rect y="571" width="1536" height="13" fill="#d7e6fa" />
      <StreetTree x={44} />
      <StreetTree x={1491} />
    </Svg>
  );
}
