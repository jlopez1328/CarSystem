export type Product = {
  id: string;
  name: string;
  cat: string;
  brand: string;
  cars: string[];
  price: number;
  stock: number;
  rating: number;
};

export const CATS = ["Frenos", "Motor", "Suspensión", "Eléctrico", "Filtros", "Lubricantes", "Iluminación"];

export const CATALOG: Product[] = [
  { id: "PF-2231", name: "Pastillas de freno delanteras", cat: "Frenos", brand: "Bosch", cars: ["Chevrolet Spark", "Chevrolet Aveo"], price: 145000, stock: 12, rating: 4.8 },
  { id: "DF-332", name: "Disco de freno ventilado", cat: "Frenos", brand: "Brembo", cars: ["Renault Logan", "Renault Sandero"], price: 210000, stock: 5, rating: 4.7 },
  { id: "LQ-04", name: "Líquido de frenos DOT4", cat: "Frenos", brand: "Motul", cars: ["Universal"], price: 32000, stock: 60, rating: 4.6 },
  { id: "CR-77", name: "Kit correa de distribución", cat: "Motor", brand: "Gates", cars: ["Mazda 2", "Mazda 3"], price: 189000, stock: 7, rating: 4.9 },
  { id: "BJ-12", name: "Bujías iridium x4", cat: "Motor", brand: "NGK", cars: ["Universal"], price: 98000, stock: 25, rating: 4.8 },
  { id: "BA-90", name: "Bomba de agua", cat: "Motor", brand: "Aisin", cars: ["Toyota Corolla", "Toyota Yaris"], price: 265000, stock: 2, rating: 4.5 },
  { id: "AM-509", name: "Amortiguador trasero", cat: "Suspensión", brand: "Monroe", cars: ["Mazda 2"], price: 320000, stock: 3, rating: 4.6 },
  { id: "TR-21", name: "Terminal de dirección", cat: "Suspensión", brand: "TRW", cars: ["Chevrolet Spark", "Kia Picanto"], price: 76000, stock: 14, rating: 4.4 },
  { id: "BT-60A", name: "Batería 60Ah", cat: "Eléctrico", brand: "MAC", cars: ["Universal"], price: 410000, stock: 0, rating: 4.7 },
  { id: "AL-55", name: "Alternador remanufacturado", cat: "Eléctrico", brand: "Valeo", cars: ["Renault Logan"], price: 590000, stock: 1, rating: 4.3 },
  { id: "FA-118", name: "Filtro de aceite", cat: "Filtros", brand: "Mann", cars: ["Renault Logan", "Nissan March"], price: 28000, stock: 40, rating: 4.8 },
  { id: "FI-220", name: "Filtro de aire motor", cat: "Filtros", brand: "Mann", cars: ["Kia Picanto", "Hyundai i10"], price: 42000, stock: 33, rating: 4.7 },
  { id: "AC-5W30", name: "Aceite sintético 5W-30 (4L)", cat: "Lubricantes", brand: "Mobil", cars: ["Universal"], price: 168000, stock: 50, rating: 4.9 },
  { id: "LD-H4", name: "Bombillos LED H4 par", cat: "Iluminación", brand: "Philips", cars: ["Universal"], price: 135000, stock: 18, rating: 4.5 },
];

export const cop = (n: number) => "$" + n.toLocaleString("es-CO");
