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
    invalidCredentials: string;
    authErrors: {
      unauthorizedDomain: string;
      operationNotAllowed: string;
      invalidApiKey: string;
      configurationNotFound: string;
    };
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
  profile: {
    userPrefix: string;
    defaultDescription: string;
    activeKeyNotice: string;
    fields: {
      apiKeyLabel: string;
      apiKeyKeepHint: string;
      labelLabel: string;
      defaultModelLabel: string;
      modelsListLabel: string;
      temperatureLabel: string;
      activeLabel: string;
    };
    toast: {
      saveSuccess: string;
      saveError: string;
      deleteSuccess: string;
      deleteError: string;
    };
  };
  exams: {
    title: string;
    emptyExams: string;
    newExam: string;
    hideDetails: string;
    showDetails: string;
    skipConfirmLabel: string;
    testExecution: {
      title: string;
      closeAria: string;
      closeTitle: string;
      statusLabel: string;
      restart: string;
      currentNode: string; // con {label} y {id}
      submitContinue: string;
      answerPlaceholder: string;
      contextTitle: string;
      contextPlaceholder: string;
      completedMessage: string;
      runningMessage: string;
      answersTitle: string;
      // estados del flow
      status: {
        idle: string;
        running: string;
        waiting_input: string;
        completed: string;
        error: string;
      };
    };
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
        run: string;
        saveSuccess: string;
        loadError: string;
        initError: string;
        saveError: string;
        saveErrorToast: string;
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
        nodeStatus: {
          runningAria: string;
          executedAria: string;
          errorAria: string;
        };
      };
      formPanel: {
        saveError: string;
        saveSuccess: string;
      };
      deleteDialog: {
        title: string;
        descriptionPrefix: string;
        descriptionSuffix: string;
        skipConfirm: string;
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
