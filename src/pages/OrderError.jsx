import ResultScreen from "@/components/organisms/ResultScreen";

export default function OrderError() {
  return (
    <ResultScreen
      variant="error"
      titleTop="THERE WAS AN ISSUE"
      titleBottom="WITH YOUR ORDER"
    />
  );
}
