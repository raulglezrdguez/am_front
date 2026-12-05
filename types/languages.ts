export type Lang = "en" | "es" | "fr" | "it" | "de";

export const SUPPORTED_LOCALES = ["en", "es", "fr", "it", "de"] as const;

export type Dictionary = {
  metadata: {
    description: string;
  };
  header: {
    exam: string;
    patient: string;
    stat: string;
    auth: string;
    closeSession: string;
    profile: string;
  };
  login: {
    title: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    emailLoginButton: string;
    orLoginWith: string;
    googleLoginButton: string;
    error: string;
    accountExistsError: string;
    popupBlockedError: string;
    googleLoginError: string;
    noAccountText: string;
    registerLinkText: string;
  };
  register: {
    passwordDontMatch: string;
    accountExistsError: string;
    passwordTooWeek: string;
    registrationError: string;
    title: string;
    confirmPasswordPlaceholder: string;
    createAccount: string;
  };
  exams: {
    title: string;
    emptyExams: string;
    newExam: string;
    createExam: {
      title: string;
      subtitle: string;
      description: string;
      instructions: string;
      year: string;
      public: string;
      publicMsg: string;
      note: string;
      noteMsg: string;
      validTitle: string;
      validSubtitle: string;
      validInstructions: string;
      validDescription: string;
      validYear: string;
    };
    editExam: {
      title: string;
      diagram: {
        title: string;
      };
      properties: {
        common: {
          nodeIdLabel: string;
          nodeIdPlaceholder: string;
          labelLabel: string;
          labelPlaceholder: string;
          saveAriaLabel: string;
          removeOptionAria: string;
          addOptionAria: string;
        };
        fallback: string;
        input: { title: string };
        output: {
          title: string;
          resultLabel: string;
          resultPlaceholder: string;
        };
        http: {
          title: string;
          endpointLabel: string;
          endpointPlaceholder: string;
          methodLabel: string;
          responseTypeLabel: string;
        };
        openRouter: {
          title: string;
          promptLabel: string;
          promptPlaceholder: string;
          modelLabel: string;
          modelDefaultOption: string;
          modelCustomOption: string;
          modelPlaceholder: string;
          temperatureLabel: string;
        };
        question: {
          title: string;
          questionLabel: string;
          questionPlaceholder: string;
          questionTypeLabel: string;
          optionsTitle: string;
          optionIdPlaceholder: string;
          optionValuePlaceholder: string;
        };
        edge: {
          title: string;
          conditionLabel: string;
          conditionPlaceholder: string;
          invalidCondition: string;
          saveSuccess: string;
        };
      };
      expression: {
        title: string;
        validId: string;
        validLabel: string;
        validVariable: string;
        validValue: string;
        saveSuccess: string;
        saveError: string;
        item: {
          label: string;
          reference: string;
          variable: string;
          operator: string;
          value: string;
        };
      };
    };
    questions: {
      label: string;
      saveError: string;
      saveSuccess: string;
      updateError: string;
      updateSuccess: string;
      deleteError: string;
      deleteSuccess: string;
      card: {
        text: string;
        type: string;
        expression: string;
        reference: string;
      };
      edit: {
        identifier: string;
        text: string;
        kind: string;
        reference: string;
        expression: string;
        variable: string;
        operator: string;
        value: string;
        answers: string;
        answer: string;
      };
    };
  };
  loading: string;
  save: string;
  saving: string;
  cancel: string;
  delete: string;
  deleting: string;
  confirmDelete: string;
  yes: string;
  no: string;
};
