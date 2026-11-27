package ifpi.ads.escola;

public class Main {
    public static void main(String[] args) {

        Aluno al = new Aluno("Pedro", 22, "ABC-123");
        Professor pr = new Professor("Joao", 30, "POO");
        al.apresentar();
        pr.apresentar();
        al.estudar();
        pr.ensinar();
    }
}