import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginPage from "@/app/login/page";

const pushMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    const { priority: _priority, ...rest } = props;
    void _priority;
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...rest} alt={String(props.alt ?? "")} />;
  },
}));

describe("LoginPage", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    pushMock.mockReset();
    window.localStorage.clear();
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it("renders email and password fields and toggles password visibility", () => {
    render(<LoginPage />);

    const emailInput = screen.getByPlaceholderText("seu@email.com");
    const passwordInput = screen.getByPlaceholderText("Sua senha secreta");
    const toggleBtn = screen.getByTitle("Mostrar senha");

    expect(emailInput).toBeInTheDocument();
    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.click(toggleBtn);
    expect(passwordInput).toHaveAttribute("type", "text");
  });

  it("stores user data and navigates to /menu on successful login", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: "u1", nome: "Especialista Teste", tipo: "especialista" }),
    }) as unknown as typeof fetch;

    render(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText("seu@email.com"), {
      target: { value: "clinico@cosmicmind.dev" },
    });
    fireEvent.change(screen.getByPlaceholderText("Sua senha secreta"), {
      target: { value: "SenhaForte123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /acessar/i }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith("/menu");
    });

    const stored = JSON.parse(window.localStorage.getItem("user_data") || "{}");
    expect(stored.nome).toBe("Especialista Teste");
  });

  it("displays an error banner when credentials are rejected", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
    }) as unknown as typeof fetch;

    render(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText("seu@email.com"), {
      target: { value: "errado@cosmicmind.dev" },
    });
    fireEvent.change(screen.getByPlaceholderText("Sua senha secreta"), {
      target: { value: "incorreta" },
    });
    fireEvent.click(screen.getByRole("button", { name: /acessar/i }));

    expect(await screen.findByText("E-mail ou senha incorretos.")).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });
});
