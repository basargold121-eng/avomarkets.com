interface AvoLogoProps {
  inverted?: boolean;
  className?: string;
}

export function AvoLogo({ inverted = false, className = '' }: AvoLogoProps) {
  const fill = inverted ? '#ffffff' : '#080e1c';
  return (
    <span className={`inline-flex flex-col items-center leading-none select-none ${className}`}>
      <svg
        width="74"
        height="18"
        viewBox="0 0 112 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Stylized wide geometric A */}
        <path
          d="M2 24L13.5 2H23.5L35 24H25.5L23.2 19.2H13.8L11.5 24H2ZM16.2 13.5H20.8L18.5 8.4L16.2 13.5Z"
          fill={fill}
        />
        {/* Stylized wide geometric V */}
        <path
          d="M36 2H46L54 17.5L62 2H72L59.5 24H48.5L36 2Z"
          fill={fill}
        />
        {/* Stylized rounded geometric O with horizontal cut */}
        <path
          d="M84 2H98C105.2 2 110 6.2 110 13C110 19.8 105.2 24 98 24H84C76.8 24 72 19.8 72 13C72 6.2 76.8 2 84 2ZM85 8.2C82 8.2 80.5 10 80.5 13C80.5 16 82 17.8 85 17.8H97C100 17.8 101.5 16 101.5 13C101.5 10 100 8.2 97 8.2H85Z"
          fill={fill}
        />
      </svg>
      <span
        className={`mt-0.5 text-[8.5px] font-extrabold tracking-[0.26em] pl-[0.26em] ${
          inverted ? 'text-white/90' : 'text-[#080e1c]'
        }`}
      >
        MARKETS
      </span>
    </span>
  );
}
