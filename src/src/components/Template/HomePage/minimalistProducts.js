import facewashImg from "../../../assets/images/SampleProducts/lumiere_facewash.jpg";
import tonerImg from "../../../assets/images/SampleProducts/lumiere_toner.jpg";
import serumImg from "../../../assets/images/SampleProducts/lumiere_serum.jpg";
import creamImg from "../../../assets/images/SampleProducts/lumiere_cream.jpg";

export const LUMIERE_SAMPLE_PRODUCTS = [
  {
    id: 1,
    title: "LUMIERE Purifying Face Wash",
    name: "LUMIERE Purifying Face Wash",
    description: "Gentle botanical foaming cleanser for purifying and balancing skin",
    price: "$68.99",
    originalPrice: "$85.00",
    image: facewashImg,
    category: "Botanical Cleanser",
    rating: 4.9,
    isNew: true,
    discount: "18% OFF",
  },
  {
    id: 2,
    title: "LUMIERE Botanical Radiance Toner",
    name: "LUMIERE Botanical Radiance Toner",
    description: "Antioxidant facial tonic infused with restorative floral essence",
    price: "$68.99",
    originalPrice: "$80.00",
    image: tonerImg,
    category: "Radiance Care",
    rating: 4.8,
    isNew: true,
    discount: "15% OFF",
  },
  {
    id: 3,
    title: "LUMIERE Botanical Glow Face Oil",
    name: "LUMIERE Botanical Glow Face Oil",
    description: "Nourishing facial elixir powered by cold-pressed floral seed oils",
    price: "$74.99",
    originalPrice: "$95.00",
    image: serumImg,
    category: "Nourishing Elixir",
    rating: 5.0,
    isNew: false,
    discount: "20% OFF",
  },
  {
    id: 4,
    title: "LUMIERE Rich Hydrating Cream",
    name: "LUMIERE Rich Hydrating Cream",
    description: "Deep moisture barrier cream with protective botanical ceramides",
    price: "$82.00",
    originalPrice: "$105.00",
    image: creamImg,
    category: "Barrier Recovery",
    rating: 4.9,
    isNew: false,
    discount: "22% OFF",
  },
];
