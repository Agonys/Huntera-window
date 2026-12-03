export interface OptionsSetting {
  label: string;
  description?: string;
  isOn: () => boolean;
  setOn: (isOn: boolean) => void;
}

export interface OptionsSection {
  title: string;
  intro: string;
  settings: OptionsSetting[];
}
