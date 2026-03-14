import MeetCounter from "../components/MeetCounter";

export default function Home() {
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] items-center justify-center px-2 py-8 sm:py-12">
      <MeetCounter />
    </div>
  );
}
