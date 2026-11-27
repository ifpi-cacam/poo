package ifpi.ads.locadora;

public class Main {

    public static void main(String[] args) {
        Carro carro =
                new Carro("Corsa",
                        120,
                        4);

        carro.exibir();
        carro.abrirPorta();
        carro.acelerar(30);
        carro.exibir();
        carro.abrirPorta();
    }
}
