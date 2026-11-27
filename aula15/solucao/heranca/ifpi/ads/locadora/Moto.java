package ifpi.ads.locadora;

public class Moto extends Veiculo{

    private int cilindradas;

    public Moto(String modelo, int vMax, int cilindradas) {
        super(modelo, vMax);
        this.cilindradas = cilindradas;
    }

    public void exibirCilindradas(){
        System.out.println("Cilindradas: " + cilindradas);
    }

    public int getCilindradas() {
        return cilindradas;
    }

    public void setCilindradas(int cilindradas) {
        this.cilindradas = cilindradas;
    }
}
