package ifpi.ads.locadora;

public class Carro extends Veiculo{

    private int portas;

    public Carro(String modelo, int vMax, int portas) {
        super(modelo, vMax);
        this.portas = portas;
    }

    public void abrirPorta(){
        if(velocidade==0){
            System.out.println("Porta Aberta!");
        }else{
            System.out.println("Carro em Movimento!");
        }
    }

    public int getPortas() {
        return portas;
    }

    public void setPortas(int portas) {
        this.portas = portas;
    }
}
