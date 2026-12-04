const providers = ['Google', 'Apple'];

export function SocialButtons({ onSelect }: { onSelect: () => void }) {
  return (
    <div>
      {providers.map((provider) => (
        <button key={provider} type="button" onClick={onSelect}>
          Войти через {provider}
        </button>
      ))}
    </div>
  );
}
