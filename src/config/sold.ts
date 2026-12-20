/** Relojes ya vendidos: aparecen en la vitrina solo como foto (la imagen ya trae la cinta «VENDIDO»), con su nombre y sin ficha ni enlace. */
export interface SoldWatch {
  marca: string;
  modelo: string;
  src: string;
  alt: string;
  ancho: number;
  alto: number;
}

export const SOLD: SoldWatch[] = [
  { marca: 'Rolex', modelo: 'Sky-Dweller', src: '/relojes/vendidos/rolex-sky-dweller.jpg', alt: 'Rolex Sky-Dweller de acero con esfera negra y bisel acanalado. Vendido', ancho: 864, alto: 1152 },
  { marca: 'Cartier', modelo: 'Tank Française', src: '/relojes/vendidos/cartier-tank-francaise.jpg', alt: 'Cartier Tank Française de acero con esfera guilloché y números romanos. Vendido', ancho: 864, alto: 1152 },
];
