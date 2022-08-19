pipeline{
   agent{
     label "build_sv2_cnt"
   }
   stages{
      stage("Sonar Analysis"){
          steps{
              script{
                  echo "Sonar Analysis !!"
                  withSonarQubeEnv("SonarServer_sv2") {
                     sh "git checkout "
                     sh "/opt/sonar-scanner-3.2.0.1227/bin/sonar-scanner"
                  }
              }
          }
      }
      stage("Quality Gate"){
          steps{
              script{
                    echo "Quality Gate Check !!"
                    timeout(time: 1, unit: "HOURS") {
                        def qg = waitForQualityGate()
                        if (qg.status != "OK") {
                            error "Pipeline aborted due to quality gate failure: ${qg.status}"
                            currentBuild.result = "FAILURE"
                        }
                    }
              }
          }
      }
   }
}