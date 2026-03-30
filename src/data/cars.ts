/**
 * Car fleet data for the hero showcase.
 * UPDATE the brand, model, tagline, and specs to match the actual vehicles.
 * Images are auto-loaded from src/assets/cars/ by filename prefix (car1-, car2-, etc.)
 */

import mustangLogo from "../assets/logo/mustang.png";
import kiaLogo from "../assets/logo/kia.png";
import bydLogo from "../assets/logo/byd.png";

const imageModules = import.meta.glob<string>("../assets/cars/*.jpg", {
  eager: true,
  import: "default",
});

function getImages(carId: string): string[] {
  return Object.entries(imageModules)
    .filter(([path]) => path.includes(`/${carId}-`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, url]) => url);
}

/** Move a specific image to the front of the array */
function withFirstImage(images: string[], filename: string): string[] {
  const idx = images.findIndex((img) => img.includes(filename));
  if (idx <= 0) return images;
  const copy = [...images];
  const [item] = copy.splice(idx, 1);
  copy.unshift(item);
  return copy;
}

export interface CarSpec {
  label: string;
  value: string;
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  tagline: string;
  specs: CarSpec[];
  images: string[];
  accent: string;
  logo?: string;
  logoInvert?: boolean; // true for dark logos that need CSS invert on dark bg
  imagePosition?: string; // CSS object-position override for portrait/awkward crops
}

export const cars: Car[] = [
  {
    id: "car1",
    brand: "BMW",
    model: "X5 xDrive40i",
    tagline: "cars.tagline.car1",
    specs: [
      { label: "cars.spec.hp", value: "340" },
      { label: "cars.spec.drivetrain", value: "AWD" },
      { label: "cars.spec.seats", value: "5+2" },
    ],
    images: getImages("car1"),
    accent: "210 50% 40%",
  },
  {
    id: "car2",
    brand: "Mercedes-Benz",
    model: "GLE 450",
    tagline: "cars.tagline.car2",
    specs: [
      { label: "cars.spec.hp", value: "367" },
      { label: "cars.spec.drivetrain", value: "4MATIC" },
      { label: "cars.spec.seats", value: "5" },
    ],
    images: getImages("car2"),
    accent: "220 35% 42%",
  },
  {
    id: "car3",
    brand: "Ford",
    model: "Mustang Mach-E",
    tagline: "cars.tagline.car3",
    specs: [
      { label: "cars.spec.hp", value: "346" },
      { label: "cars.spec.drivetrain", value: "AWD" },
      { label: "cars.spec.range", value: "540 km" },
    ],
    images: withFirstImage(getImages("car3"), "car3-b"),
    accent: "215 40% 42%",
    logo: mustangLogo,
  },
  {
    id: "car4",
    brand: "Kia",
    model: "EV6",
    tagline: "cars.tagline.car4",
    specs: [
      { label: "cars.spec.hp", value: "325" },
      { label: "cars.spec.drivetrain", value: "AWD" },
      { label: "cars.spec.range", value: "528 km" },
    ],
    images: getImages("car4"),
    accent: "220 30% 38%",
    logo: kiaLogo,
    logoInvert: true,
  },
  {
    id: "car5",
    brand: "BYD",
    model: "Tang",
    tagline: "cars.tagline.car5",
    specs: [
      { label: "cars.spec.hp", value: "517" },
      { label: "cars.spec.drivetrain", value: "AWD" },
      { label: "cars.spec.range", value: "400 km" },
    ],
    images: getImages("car5"),
    accent: "0 50% 45%",
    logo: bydLogo,
    logoInvert: true,
    imagePosition: "center 7h5%",
  },
];

export const featuredCar = cars[0];
export const featuredCars = [cars[2], cars[3], cars[4]];
