package ifpi.ads.escola;

public class Pessoa {

    protected String nome;
    protected int idade;

    public Pessoa(String nome, int idade) {
        this.nome = nome;
        this.idade = idade;
    }

    protected void apresentar(){
        System.out.println("Nome: " + nome + " Idade: " + idade);
    }
}
