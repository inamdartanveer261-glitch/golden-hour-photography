import StudioSettingsForm from "./settings-form";

export default function StudioSettingsPage() {
  return <div><p className="eyebrow">Studio configuration</p><h1 className="display-font mt-3 text-5xl md:text-6xl">Brand details.</h1><p className="mt-4 max-w-xl text-sm leading-7 text-black/55">Set the real studio contact information and brand story before publishing the website.</p><StudioSettingsForm/></div>;
}
