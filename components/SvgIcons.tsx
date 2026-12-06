import React from 'react';
import Svg, {
  Path,
  Circle,
  Rect,
  Polygon,
  G,
  Defs,
  LinearGradient as SvgGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

export interface IconProps {
  size?: number;
  color?: string;
  fill?: string;
}

export const PlayIcon: React.FC<IconProps> = ({ size = 24, color = '#090D16' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Polygon points="7,4 20,12 7,20" fill={color} />
  </Svg>
);

export const PauseIcon: React.FC<IconProps> = ({ size = 24, color = '#090D16' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="6" y="4" width="4" height="16" rx="1.5" fill={color} />
    <Rect x="14" y="4" width="4" height="16" rx="1.5" fill={color} />
  </Svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 24, color = '#F8FAFC' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M16 16L21 21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const HomeIcon: React.FC<IconProps> = ({ size = 24, color = '#64748B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 10.5L12 3L21 10.5V20C21 20.5523 20.5523 21 20 21H15V14H9V21H4C3.44772 21 3 20.5523 3 20V10.5Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const LibraryIcon: React.FC<IconProps> = ({ size = 24, color = '#64748B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 19.5V5C4 3.89543 4.89543 3 6 3H20V21H6C4.89543 21 4 20.1046 4 19.5Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M6 3V21" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M10 7H16" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M10 11H16" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const SunIcon: React.FC<IconProps> = ({ size = 24, color = '#F5A623' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="5" stroke={color} strokeWidth="2" fill={color} />
    <G stroke={color} strokeWidth="2" strokeLinecap="round">
      <Path d="M12 2V4" />
      <Path d="M12 20V22" />
      <Path d="M2 12H4" />
      <Path d="M20 12H22" />
      <Path d="M4.93 4.93L6.34 6.34" />
      <Path d="M17.66 17.66L19.07 19.07" />
      <Path d="M4.93 19.07L6.34 17.66" />
      <Path d="M17.66 6.34L19.07 4.93" />
    </G>
  </Svg>
);

export const GoldenSunIcon: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <SunIcon size={size} color="#F5A623" />
);

export const MoonIcon: React.FC<IconProps> = ({ size = 24, color = '#F5A623' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
      fill={color}
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const CrescentMoonIcon: React.FC<{ size?: number; color?: string }> = ({ size = 24, color = '#F5A623' }) => (
  <MoonIcon size={size} color={color} />
);

export const HeartIcon: React.FC<{ size?: number; active?: boolean; color?: string }> = ({
  size = 24,
  active = false,
  color,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z"
      fill={active ? (color || '#F5A623') : 'none'}
      stroke={active ? (color || '#F5A623') : (color || '#94A3B8')}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const PrevIcon: React.FC<IconProps> = ({ size = 24, color = '#F8FAFC' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Polygon points="19,20 9,12 19,4" fill={color} />
    <Rect x="5" y="4" width="3" height="16" rx="1" fill={color} />
  </Svg>
);

export const SkipBackIcon = PrevIcon;

export const NextIcon: React.FC<IconProps> = ({ size = 24, color = '#F8FAFC' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Polygon points="5,4 15,12 5,20" fill={color} />
    <Rect x="16" y="4" width="3" height="16" rx="1" fill={color} />
  </Svg>
);

export const SkipForwardIcon = NextIcon;

export const RepeatIcon: React.FC<{ size?: number; mode?: 'off' | 'one' | 'all' | 'ab'; color?: string }> = ({
  size = 24,
  mode = 'off',
  color: customColor,
}) => {
  const color = customColor || (mode !== 'off' ? '#F5A623' : '#94A3B8');
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M17 1L21 5L17 9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M3 11V9C3 6.79086 4.79086 5 7 5H21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M7 23L3 19L7 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M21 13V15C21 17.2091 19.2091 19 17 19H3" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {mode === 'one' && <Circle cx="12" cy="12" r="2.5" fill="#F5A623" />}
      {mode === 'ab' && (
        <G>
          <Circle cx="8" cy="12" r="2" fill="#F5A623" />
          <Circle cx="16" cy="12" r="2" fill="#F5A623" />
        </G>
      )}
    </Svg>
  );
};

export const ChevronRightIcon: React.FC<IconProps> = ({ size = 24, color = '#F8FAFC' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 18L15 12L9 6" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const ChevronLeftIcon: React.FC<IconProps> = ({ size = 24, color = '#F8FAFC' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M15 18L9 12L15 6" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const ChevronUpIcon: React.FC<IconProps> = ({ size = 20, color = '#F5A623' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M18 15L12 9L6 15" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 24, color = '#94A3B8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 9L12 15L18 9" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const EllipsisIcon: React.FC<IconProps> = ({ size = 24, color = '#F8FAFC' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="5" cy="12" r="2" fill={color} />
    <Circle cx="12" cy="12" r="2" fill={color} />
    <Circle cx="19" cy="12" r="2" fill={color} />
  </Svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 24, color = '#94A3B8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M18 6L6 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M6 6L18 18" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const PersonIcon: React.FC<IconProps> = ({ size = 24, color = '#F5A623' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 21V19C20 16.7909 18.2091 15 16 15H8C5.79086 15 4 16.7909 4 19V21"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 24, color = '#10B981' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M20 6L9 17L4 12" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CloudDoneIcon: React.FC<IconProps> = ({ size = 24, color = '#10B981' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19.35 10.04C18.67 6.59 15.64 4 12 4C9.11 4 6.6 5.64 5.35 8.04C2.34 8.36 0 10.91 0 14C0 17.31 2.69 20 6 20H19C21.76 20 24 17.76 24 15C24 12.36 21.95 10.22 19.35 10.04Z"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M9 13.5L11.5 16L16.5 10" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const ClockIcon: React.FC<IconProps> = ({ size = 24, color = '#94A3B8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M12 7V12L15 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const PlaylistIcon: React.FC<IconProps> = ({ size = 24, color = '#F5A623' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M21 15V6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M18.5 18C17.1193 18 16 16.8807 16 15.5C16 14.1193 17.1193 13 18.5 13C19.8807 13 21 14.1193 21 15.5V18H18.5Z" stroke={color} strokeWidth="2" />
    <Path d="M3 6H15" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M3 10H15" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M3 14H11" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 24, color = '#EF4444' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 6H21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M19 6V20C19 21.1046 18.1046 22 17 22H7C5.89543 22 5 21.1046 5 20V6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M8 6V4C8 2.89543 8.89543 2 10 2H14C15.1046 2 16 2.89543 16 4V6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const DownloadUpdateIcon: React.FC<IconProps> = ({ size = 24, color = '#F5A623' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3V15M12 15L7 10M12 15L17 10"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M4 17V19C4 20.1046 4.89543 21 6 21H18C19.1046 21 20 20.1046 20 19V17"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const RefreshIcon: React.FC<IconProps> = ({ size = 24, color = '#F8FAFC' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 12A9 9 0 1 1 18.36 5.64"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M21 3V8H16"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ShieldCheckIcon: React.FC<IconProps> = ({ size = 24, color = '#10B981' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2L4 5V11C4 16.55 7.42 21.74 12 23C16.58 21.74 20 16.55 20 11V5L12 2Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M9 12L11 14L15 10"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ArabicCalligraphyFallback: React.FC<{ size?: number; initials?: string }> = ({
  size = 66,
  initials = 'قرآن',
}) => (
  <Svg width={size} height={size} viewBox="0 0 66 66" fill="none">
    <Circle cx="33" cy="33" r="32" fill="#162032" stroke="#F5A623" strokeWidth="1.5" />
    <Circle cx="33" cy="33" r="27" stroke="rgba(245, 166, 35, 0.25)" strokeWidth="1" strokeDasharray="3 3" />
    <G stroke="#F5A623" strokeWidth="1" opacity="0.22">
      <Path d="M33 10 L33 56" />
      <Path d="M10 33 L56 33" />
      <Path d="M16 16 L50 50" />
      <Path d="M50 16 L16 50" />
    </G>
    <Circle cx="33" cy="33" r="20" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(245, 166, 35, 0.4)" strokeWidth="1" />
    <SvgText
      x="33"
      y="37"
      fill="#F5A623"
      fontSize="11"
      fontWeight="bold"
      textAnchor="middle"
    >
      {initials}
    </SvgText>
  </Svg>
);
