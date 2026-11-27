package ifpi.ads.locadora;

public class Veiculo {

    protected String modelo;
    protected int velocidade;
    protected int vMax;

    public Veiculo(String modelo, int vMax) {
        this.modelo = modelo;
        this.velocidade = 0;
        this.vMax = vMax;
    }

    public void acelerar(int valor){
        if((velocidade+valor)<=vMax) {
            velocidade += valor;
        }else{
            velocidade = vMax;
        }
    }

    public void exibir(){
        System.out.println("Modelo: " + modelo + " Velocidade: " + velocidade);
    }

    public String getModelo() {
        return modelo;
    }

    public void setModelo(String modelo) {
        this.modelo = modelo;
    }

    public int getVelocidade() {
        return velocidade;
    }

    public void setVelocidade(int velocidade) {
        this.velocidade = velocidade;
    }

    public int getvMax() {
        return vMax;
    }

    public void setvMax(int vMax) {
        this.vMax = vMax;
    }

}
