interface Props { title: string; }
const RoleStub = ({ title }: Props) => (
  <div className="p-4">
    <h1 className="text-[22px] font-semibold text-op-indigo mb-2">{title}</h1>
    <div className="bg-white rounded-xl border border-op-line p-6 text-op-mute text-[15px]">
      Sezione in costruzione. Verrà completata nei prossimi step.
    </div>
  </div>
);
export default RoleStub;
