interface EndScreenProps {
  isEnd: boolean;
  reducedMotion: boolean;
}

export default function EndScreen({ isEnd, reducedMotion }: EndScreenProps) {
  return (
    <>
      <div
        role="status"
        className="absolute top-[20%] z-14 sm:text-5xl text-3xl space-x-4 font-bold text-yellow-400 gradient-text"
      >
        {isEnd ? "We've launched!" : ""}
      </div>
      {isEnd && !reducedMotion && (
        <img
          src={`${import.meta.env.BASE_URL}BigBang.gif`}
          alt=""
          className="fixed top-0 left-0 h-screen w-full z-13"
        />
      )}
    </>
  );
}
