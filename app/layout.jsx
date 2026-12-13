import './globals.css';
import LoadingLogo from '../components/loading-logo';

export const metadata = {
  title: 'ASHA SADHANA TEKNOLOGI',
  description: 'ASHA SADHANA TEKNOLOGI membangun website, sistem SaaS, dan produk digital untuk bisnis.',
  icons: {
    icon: '/AST.png',
    shortcut: '/AST.png',
    apple: '/AST.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <LoadingLogo />
        {children}
      </body>
    </html>
  );
}
