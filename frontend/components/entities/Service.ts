import Tag from "./Tag";

export default interface Service {
  id: number;
  title: string;
  description: string;
  image_url: string;
  tags: Tag[];
}
