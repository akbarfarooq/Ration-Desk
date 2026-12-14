import StockPanel from "../components/stock-panel";

export default function StockPage() {
  return (
    <main>
      <h1>Stock</h1>
      <p>Record received ration and see which items are running low.</p>
      <StockPanel />
    </main>
  );
}
