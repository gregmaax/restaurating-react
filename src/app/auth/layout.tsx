export const metadata = {
  title: "Restaurating",
  description: "Vos restaurants, vos notes et vos souvenirs.",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh items-center justify-center">{children}</div>
  );
}
