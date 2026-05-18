import Link from 'next/link';

type Props = {
    children: React.ReactNode;
    href?: string;
    loading?: boolean;
    loadingText?: string;
    disabled?: boolean;
    variant?: 'default' | 'ghost';
    className?: string;
};

const variantStyles = {
    default: {
        className: 'text-white bg-gradient-to-br from-[#061E91] to-[#2D395A] shadow-[0_2px_10px_rgba(6,30,145,0.22)] hover:from-[#0A2DB5] hover:shadow-[0_4px_14px_rgba(6,30,145,0.32)]',
        style: {},
    },
    ghost: {
        className: 'text-white bg-gradient-to-br from-[#1a3acc] to-[#6B5FE0] hover:from-[#2244dd] hover:to-[#7B6FF0]',
        style: {},
    },
};

export default function SubmitButton({
    children,
    href,
    loading,
    loadingText = '처리 중...',
    disabled,
    variant = 'default',
    className = '',
}: Props) {
    const { className: variantClass, style } = variantStyles[variant];
    const base = `group inline-flex items-center justify-center gap-2.5 px-[26px] py-[13px] rounded-full text-[15px] leading-[1.4] font-semibold tracking-[-0.01em] active:scale-[0.98] disabled:opacity-50 transition-[background,color,transform] duration-200 ${variantClass} ${className}`;

    if (href) {
        return (
            <Link href={href} className={base} style={style}>
                {children}
            </Link>
        );
    }

    return (
        <button type="submit" disabled={disabled || loading} className={base} style={style}>
            {loading ? loadingText : children}
        </button>
    );
}
