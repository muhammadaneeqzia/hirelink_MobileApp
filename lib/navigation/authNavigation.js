import { CommonActions } from '@react-navigation/native';

export const navigateToLoginAfterLogout = (navigation) => {
  if (!navigation) {
    return;
  }

  let rootNavigation = navigation;
  while (rootNavigation.getParent()) {
    rootNavigation = rootNavigation.getParent();
  }

  rootNavigation.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    })
  );
};
