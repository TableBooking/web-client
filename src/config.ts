const mock = import.meta.env.VITE_USE_MOCK_API === 'true';

export const features = {
  mock,
  tracking: import.meta.env.VITE_ENABLE_TRACKING !== 'false' || mock,
  notifications: import.meta.env.VITE_ENABLE_NOTIFICATIONS !== 'false' || mock,
};
