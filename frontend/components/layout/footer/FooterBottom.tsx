export default function FooterBottom({
  copyright,
}: {
  copyright: string;
}) {
  return (
    <div className="w-full flex items-center justify-center">
      <p className="text-blue-200 text-sm text-center">{copyright}</p>
    </div>
  );
}
