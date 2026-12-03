package portfolio.dto;

import java.time.LocalDate;

public class AdminResponseDTO {

    private Long id;
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private String pronoun;
    private String currentPosition;
    private String myQuote;
    private String headLine;
    private String about;
    private Long profileImageAssetId;
    private Long resumeAssetId;
    private AdminAddressResponseDTO adminAddressResponseDTO;

    public AdminResponseDTO() {

    }

    public AdminResponseDTO(long id, String firstName, String lastName, LocalDate dateOfBirth, String pronoun,
                    String currentPosition, String myQuote, String headLine, String about,
                    Long profileImageAssetId, Long resumeAssetId,
                    AdminAddressResponseDTO adminAddressResponseDTO) {

        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.dateOfBirth = dateOfBirth;
        this.pronoun = pronoun;
        this.currentPosition = currentPosition;
        this.myQuote = myQuote;
        this.headLine = headLine;
        this.about = about;
        this.profileImageAssetId = profileImageAssetId;
        this.resumeAssetId = resumeAssetId;
        this.adminAddressResponseDTO = adminAddressResponseDTO;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getPronoun() {
        return pronoun;
    }

    public void setPronoun(String pronoun) {
        this.pronoun = pronoun;
    }

    public String getCurrentPosition() {
        return currentPosition;
    }

    public void setCurrentPosition(String currentPosition) {
        this.currentPosition = currentPosition;
    }

    public String getMyQuote() {
        return myQuote;
    }

    public void setMyQuote(String myQuote) {
        this.myQuote = myQuote;
    }

    public String getHeadLine() {
        return headLine;
    }

    public void setHeadLine(String headLine) {
        this.headLine = headLine;
    }

    public String getAbout() {
        return about;
    }

    public void setAbout(String about) {
        this.about = about;
    }
    
    public Long getProfileImageAssetId() {
    	return profileImageAssetId;
    }
    
    public void setProfileImageAssetId(Long profileImageAssetId) {
    	this.profileImageAssetId = profileImageAssetId;
    }

    public Long getResumeAssetId() {
        return resumeAssetId;
    }

    public void setResumeAssetId(Long resumeAssetId) {
        this.resumeAssetId = resumeAssetId;
    }
    
    public AdminAddressResponseDTO getAdminAddressResponseDTO() {
    	return adminAddressResponseDTO;
    }
    
    public void setAdminAddressResponseDTO(AdminAddressResponseDTO adminAddressResponseDTO) {
    	this.adminAddressResponseDTO = adminAddressResponseDTO;
    }

    @Override
    public String toString() {
        return "AdminDTO [id = " + id +
                ", firstName = " + firstName +
                ", lastName = " + lastName +
                ", dateOfBirth = " + dateOfBirth +
                ", pronoun = " + pronoun +
                ", currentPosition = " + currentPosition +
                ", myQuote = " + myQuote +
                ", headLine = " + headLine +
                ", about = " + about +
                ", profileImageAssetId = " + profileImageAssetId +
                ", resumeAssetId = " + resumeAssetId +
                ", adminAddressResponseDTO= " + adminAddressResponseDTO +
                "]";
    }
}
