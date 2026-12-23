type BrandLogoProps = {
  size?: number
  className?: string
}

/**
 * Atolla 新版官网品牌标：几何棱镜「A」标识（同步自 Atolla-beta/web/public/app-logo-dark.png）
 */
export default function BrandLogo({ size = 28, className = '' }: BrandLogoProps) {
  return (
    <img
      className={`brand-logo ${className}`.trim()}
      src="/atolla-nav-mark.png"
      alt="Atolla"
      width={size}
      height={size}
      decoding="async"
    />
  )
}
