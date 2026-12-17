import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { LoginScreen } from './login-screen';

describe('LoginScreen', () => {
  it('no llama al servidor si faltan datos y muestra qué corregir', async () => {
    const onSubmit = jest.fn();
    render(<LoginScreen notice={null} onSubmit={onSubmit} onBack={() => undefined} />);
    fireEvent.press(screen.getByLabelText('Entrar'));
    await waitFor(() => expect(screen.getByText('Escribe tu contraseña')).toBeTruthy());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('envía el usuario normalizado y la contraseña', async () => {
    const onSubmit = jest.fn().mockResolvedValue({ ok: true });
    render(<LoginScreen notice={null} onSubmit={onSubmit} onBack={() => undefined} />);
    fireEvent.changeText(screen.getByLabelText('Usuario'), ' Bodega1 ');
    fireEvent.changeText(screen.getByLabelText('Contraseña'), 'clave');
    fireEvent.press(screen.getByLabelText('Entrar'));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ username: 'bodega1', password: 'clave' }),
    );
  });

  it('muestra el error que devuelve el servidor', async () => {
    const onSubmit = jest
      .fn()
      .mockResolvedValue({ ok: false, message: 'Usuario o contraseña incorrectos.' });
    render(<LoginScreen notice={null} onSubmit={onSubmit} onBack={() => undefined} />);
    fireEvent.changeText(screen.getByLabelText('Usuario'), 'bodega1');
    fireEvent.changeText(screen.getByLabelText('Contraseña'), 'mala');
    fireEvent.press(screen.getByLabelText('Entrar'));
    await waitFor(() => expect(screen.getByText('Usuario o contraseña incorrectos.')).toBeTruthy());
  });

  it('muestra el aviso previo y permite volver', () => {
    const onBack = jest.fn();
    render(<LoginScreen notice="Tu sesión venció." onSubmit={jest.fn()} onBack={onBack} />);
    expect(screen.getByText('Tu sesión venció.')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Volver'));
    expect(onBack).toHaveBeenCalled();
  });
});
