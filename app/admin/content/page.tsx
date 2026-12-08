import ContentManager from "./content-manager";

export default function StudioContentPage() {
  return <div><p className="eyebrow">Website management</p><h1 className="display-font mt-3 text-5xl md:text-6xl">Studio content.</h1><p className="mt-4 max-w-xl text-sm leading-7 text-black/55">Manage portfolio projects, services, testimonials and the enquiries sent through your website.</p><ContentManager/></div>;
}
