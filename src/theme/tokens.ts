export type Theme = {
  colors: {
    brand: string
    brandSoft: string
    accent: string
    background: string
    surface: string
    surfaceMuted: string
    border: string
    text: string
    muted: string
    danger: string
    success: string
  }
  spacing: {
    xs: number
    sm: number
    md: number
    lg: number
    xl: number
    xxl: number
  }
  radius: {
    sm: number
    md: number
    lg: number
    xl: number
  }
  font: {
    familyBase: string
    familyDisplay: string
    sizeXs: number
    sizeSm: number
    sizeMd: number
    sizeLg: number
    sizeXl: number
    sizeXxl: number
    weightRegular: string
    weightMedium: string
    weightSemibold: string
    weightBold: string
  }
  shadow: {
    color: string
    radius: number
    offsetY: number
    opacity: number
  }
}

export const lightTheme: Theme = {
  colors: {
    brand: '#1FB06B',
    brandSoft: 'rgba(31, 176, 107, 0.18)',
    accent: '#F2B65B',
    background: '#F2F4F7',
    surface: '#FFFFFF',
    surfaceMuted: '#F1F3F4',
    border: '#E6E9EA',
    text: '#1F2A26',
    muted: '#7A8782',
    danger: '#D64545',
    success: '#1FB06B',
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 36,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },
  font: {
    familyBase: 'Manrope_400Regular',
    familyDisplay: 'Sora_600SemiBold',
    sizeXs: 12,
    sizeSm: 14,
    sizeMd: 16,
    sizeLg: 18,
    sizeXl: 20,
    sizeXxl: 22,
    weightRegular: '400',
    weightMedium: '500',
    weightSemibold: '600',
    weightBold: '700',
  },
  shadow: {
    color: 'rgba(17, 24, 39, 0.08)',
    radius: 14,
    offsetY: 12,
    opacity: 1,
  },
}

export const darkTheme: Theme = {
  ...lightTheme,
  colors: {
    brand: '#36D195',
    brandSoft: 'rgba(54, 209, 149, 0.18)',
    accent: '#F2B65B',
    background: '#0C1211',
    surface: '#121A18',
    surfaceMuted: '#1A2422',
    border: '#22302D',
    text: '#F4F6F5',
    muted: '#A4B0AC',
    danger: '#F06A6A',
    success: '#36D195',
  },
  shadow: {
    color: 'rgba(0, 0, 0, 0.28)',
    radius: 16,
    offsetY: 14,
    opacity: 1,
  },
}
